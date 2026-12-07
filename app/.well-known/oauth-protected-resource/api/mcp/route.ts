export const runtime = "nodejs";

export async function GET() {
  return Response.json(
    {
      resource: "https://www.glawnaturale.com/api/mcp",
      authorization_servers: [
        "https://nvyosytanehndpyegrgb.supabase.co/auth/v1",
      ],
      bearer_methods_supported: ["header"],
      scopes_supported: ["openid", "email"],
    },
    { headers: { "Cache-Control": "public, max-age=300" } }
  );
}
