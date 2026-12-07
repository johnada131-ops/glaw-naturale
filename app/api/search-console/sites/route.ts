import { NextResponse } from "next/server";
import { authenticateConnectorRequest, listSearchConsoleSites, runAsConnectorUser } from "@/lib/search-console/client";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const userId = await authenticateConnectorRequest(request);
  if (!userId) {
    return NextResponse.json({ success: false, error: "Unauthorized." }, { status: 401 });
  }
  return runAsConnectorUser(userId, async () => {
  try {
    return NextResponse.json({ success: true, ...(await listSearchConsoleSites()) });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Could not list properties." },
      { status: 502 }
    );
  }
  });
}
