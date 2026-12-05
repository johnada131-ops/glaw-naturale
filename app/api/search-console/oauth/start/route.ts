import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import {
  getGoogleOAuthConfig,
  GOOGLE_SEARCH_CONSOLE_SCOPE,
} from "@/lib/search-console/oauth";

export const runtime = "nodejs";

export async function GET() {
  try {
    const { clientId, redirectUri } = getGoogleOAuthConfig();
    const state = randomBytes(32).toString("hex");
    const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");

    url.searchParams.set("client_id", clientId);
    url.searchParams.set("redirect_uri", redirectUri);
    url.searchParams.set("response_type", "code");
    url.searchParams.set("scope", `openid email ${GOOGLE_SEARCH_CONSOLE_SCOPE}`);
    url.searchParams.set("access_type", "offline");
    url.searchParams.set("prompt", "consent");
    url.searchParams.set("include_granted_scopes", "true");
    url.searchParams.set("state", state);

    const response = NextResponse.redirect(url);
    response.cookies.set("glaw_search_console_oauth_state", state, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 600,
    });

    return response;
  } catch (error) {
    console.error("Search Console OAuth start error:", error);
    return NextResponse.json(
      { success: false, error: "Google connection is not configured yet." },
      { status: 500 }
    );
  }
}
