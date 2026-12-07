import { createHmac, randomBytes } from "node:crypto";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  getEncryptionKey,
  getGoogleOAuthConfig,
  GOOGLE_SEARCH_CONSOLE_SCOPE,
} from "@/lib/search-console/oauth";

export const runtime = "nodejs";

function createOAuthState(userId: string) {
  const timestamp = Date.now().toString();
  const nonce = randomBytes(32).toString("hex");
  const payload = timestamp + "." + nonce + "." + userId;
  const signature = createHmac("sha256", getEncryptionKey())
    .update(payload)
    .digest("hex");
  return payload + "." + signature;
}

export async function GET() {
  try {
    const cookieStore = await cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      {
        cookies: {
          getAll: () => cookieStore.getAll(),
          setAll: (cookiesToSet) => {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          },
        },
      }
    );

    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) {
      const loginUrl = new URL("/admin/login", process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.glawnaturale.com");
      loginUrl.searchParams.set("redirectedFrom", "/api/search-console/oauth/start");
      return NextResponse.redirect(loginUrl);
    }

    const { clientId, redirectUri } = getGoogleOAuthConfig();
    const state = createOAuthState(data.user.id);
    const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");

    url.searchParams.set("client_id", clientId);
    url.searchParams.set("redirect_uri", redirectUri);
    url.searchParams.set("response_type", "code");
    url.searchParams.set("scope", "openid email " + GOOGLE_SEARCH_CONSOLE_SCOPE);
    url.searchParams.set("access_type", "offline");
    url.searchParams.set("prompt", "consent");
    url.searchParams.set("include_granted_scopes", "true");
    url.searchParams.set("state", state);

    return NextResponse.redirect(url);
  } catch (error) {
    console.error("Search Console OAuth start error:", error);
    return NextResponse.json(
      { success: false, error: "Google connection is not configured yet." },
      { status: 500 }
    );
  }
}
