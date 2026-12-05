import { timingSafeEqual } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";
import {
  encryptRefreshToken,
  getGoogleOAuthConfig,
  GOOGLE_SEARCH_CONSOLE_SCOPE,
} from "@/lib/search-console/oauth";

export const runtime = "nodejs";

function sameState(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export async function GET(request: NextRequest) {
  const stateCookie = request.cookies.get("glaw_search_console_oauth_state")?.value;
  const state = request.nextUrl.searchParams.get("state");
  const code = request.nextUrl.searchParams.get("code");
  const oauthError = request.nextUrl.searchParams.get("error");

  const clearCookie = (response: NextResponse) => {
    response.cookies.set("glaw_search_console_oauth_state", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });
    return response;
  };

  if (oauthError) {
    return clearCookie(NextResponse.json(
      { success: false, error: "Google authorization was not completed." },
      { status: 400 }
    ));
  }

  if (!stateCookie || !state || !sameState(stateCookie, state) || !code) {
    return clearCookie(NextResponse.json(
      { success: false, error: "Invalid or expired OAuth state. Start the connection again." },
      { status: 400 }
    ));
  }

  try {
    const { clientId, clientSecret, redirectUri } = getGoogleOAuthConfig();
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
      cache: "no-store",
    });

    const tokenData = await tokenResponse.json();
    if (!tokenResponse.ok) {
      console.error("Google token exchange failed:", tokenData.error);
      throw new Error("Google token exchange failed.");
    }

    if (!tokenData.refresh_token) {
      throw new Error("Google did not return a refresh token. Revoke the app's prior access and reconnect.");
    }

    const userResponse = await fetch(
      "https://openidconnect.googleapis.com/v1/userinfo",
      {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
        cache: "no-store",
      }
    );
    const userData = await userResponse.json();

    if (!userResponse.ok || !userData.email) {
      throw new Error("Could not identify the Google account used for authorization.");
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseUrl || !serviceRoleKey) {
      throw new Error("Supabase server credentials are not configured.");
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const { error: saveError } = await supabase
      .from("search_console_connections")
      .upsert(
        {
          property_url: "sc-domain:glawnaturale.com",
          connected_email: userData.email,
          encrypted_refresh_token: encryptRefreshToken(tokenData.refresh_token),
          scopes: ["openid", "email", GOOGLE_SEARCH_CONSOLE_SCOPE],
          updated_at: new Date().toISOString(),
        },
        { onConflict: "property_url" }
      );

    if (saveError) {
      console.error("Could not save Search Console connection:", saveError.message);
      throw new Error("The Google connection was authorized but could not be saved.");
    }

    return clearCookie(NextResponse.json({
      success: true,
      message: "Google authorization completed. The Search Console property still needs to be confirmed.",
      connected_email: userData.email,
    }));
  } catch (error) {
    console.error("Search Console OAuth callback error:", error);
    return clearCookie(NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Google connection failed.",
      },
      { status: 500 }
    ));
  }
}
