import { NextResponse } from "next/server";
import { isAuthorizedConnectorRequest, listSearchConsoleSites } from "@/lib/search-console/client";

export const runtime = "nodejs";

export async function GET(request: Request) {
  if (!isAuthorizedConnectorRequest(request)) {
    return NextResponse.json({ success: false, error: "Unauthorized." }, { status: 401 });
  }
  try {
    return NextResponse.json({ success: true, ...(await listSearchConsoleSites()) });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Could not list properties." },
      { status: 502 }
    );
  }
}
