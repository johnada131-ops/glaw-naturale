import { AsyncLocalStorage } from "node:async_hooks";
import { createClient } from "@supabase/supabase-js";
import { decryptRefreshToken, encryptRefreshToken, getGoogleOAuthConfig } from "@/lib/search-console/oauth";

type Connection = {
  property_url: string;
  encrypted_refresh_token: string;
  connected_email: string | null;
};

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Search Console storage is not configured.");
  return createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
}

const connectorUserContext = new AsyncLocalStorage<string>();

export async function authenticateConnectorRequest(request: Request): Promise<string | null> {
  const authorization = request.headers.get("authorization");
  const match = authorization?.match(/^Bearer\s+(.+)$/i);
  const token = match?.[1]?.trim();
  if (!token) return null;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;

  const supabase = createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) return null;
  return data.user.id;
}

export function runAsConnectorUser<T>(userId: string, callback: () => T): T {
  return connectorUserContext.run(userId, callback);
}

function getConnectorUserId(): string {
  const userId = connectorUserContext.getStore();
  if (!userId) throw new Error("The authenticated connector identity is missing.");
  return userId;
}

async function getConnection(propertyUrl?: string): Promise<Connection> {
  const supabase = getSupabaseAdmin();
  let query = supabase.from("search_console_connections")
    .select("property_url, encrypted_refresh_token, connected_email, owner_user_id")
    .eq("owner_user_id", getConnectorUserId())
    .order("updated_at", { ascending: false })
    .limit(1);
  if (propertyUrl) query = query.eq("property_url", propertyUrl) as typeof query;
  const { data, error } = await query.maybeSingle();
  if (error) throw new Error("Could not load the saved Search Console connection.");
  if (!data) throw new Error("No Search Console connection is available.");
  return data as Connection;
}

async function getAccessToken(connection: Connection): Promise<string> {
  const { clientId, clientSecret } = getGoogleOAuthConfig();
  const refreshToken = decryptRefreshToken(connection.encrypted_refresh_token);
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
    cache: "no-store",
  });
  const result = await response.json();
  if (!response.ok || !result.access_token) {
    console.error("Google access-token refresh failed:", result.error);
    throw new Error("Google authorization expired or could not be refreshed. Reconnect Search Console.");
  }
  if (result.refresh_token) {
    const supabase = getSupabaseAdmin();
    await supabase.from("search_console_connections")
      .update({
        encrypted_refresh_token: encryptRefreshToken(result.refresh_token),
        updated_at: new Date().toISOString(),
      })
      .eq("property_url", connection.property_url)
      .eq("owner_user_id", getConnectorUserId());
  }
  return result.access_token as string;
}

export async function listSearchConsoleSites() {
  const connection = await getConnection();
  const token = await getAccessToken(connection);
  const response = await fetch("https://www.googleapis.com/webmasters/v3/sites", {
    headers: { Authorization: "Bearer " + token },
    cache: "no-store",
  });
  const result = await response.json();
  if (!response.ok) throw new Error("Google could not list accessible Search Console properties.");
  return {
    connected_email: connection.connected_email,
    sites: (result.siteEntry ?? []).map((site: { siteUrl: string; permissionLevel: string }) => ({
      site_url: site.siteUrl,
      permission_level: site.permissionLevel,
    })),
  };
}

export async function querySearchConsole(input: {
  propertyUrl: string;
  startDate: string;
  endDate: string;
  dimensions?: string[];
  rowLimit?: number;
  startRow?: number;
  type?: string;
}) {
  const connection = await getConnection(input.propertyUrl);
  const token = await getAccessToken(connection);
  const response = await fetch(
    "https://www.googleapis.com/webmasters/v3/sites/" +
      encodeURIComponent(input.propertyUrl) + "/searchAnalytics/query",
    {
      method: "POST",
      headers: {
        Authorization: "Bearer " + token,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        startDate: input.startDate,
        endDate: input.endDate,
        dimensions: input.dimensions ?? ["date"],
        rowLimit: Math.min(Math.max(input.rowLimit ?? 100, 1), 25000),
        startRow: Math.max(input.startRow ?? 0, 0),
        type: input.type ?? "web",
      }),
      cache: "no-store",
    }
  );
  const result = await response.json();
  if (!response.ok) {
    console.error("Search Console query failed:", result.error?.message);
    throw new Error(result.error?.message ?? "Search Console performance query failed.");
  }
  return {
    property_url: input.propertyUrl,
    start_date: input.startDate,
    end_date: input.endDate,
    dimensions: input.dimensions ?? ["date"],
    rows: result.rows ?? [],
    response_aggregation_type: result.responseAggregationType ?? null,
  };
}
