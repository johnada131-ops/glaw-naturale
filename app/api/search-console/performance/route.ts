import { NextResponse } from "next/server";
import { authenticateConnectorRequest, querySearchConsole, runAsConnectorUser } from "@/lib/search-console/client";

export const runtime = "nodejs";

const validDate = (value: unknown): value is string =>
  typeof value === "string" &&
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(Date.parse(value)) &&
  new Date(value + "T00:00:00.000Z").toISOString().slice(0, 10) === value;

export async function POST(request: Request) {
  const userId = await authenticateConnectorRequest(request);
  if (!userId) {
    return NextResponse.json({ success: false, error: "Unauthorized." }, { status: 401 });
  }
  return runAsConnectorUser(userId, async () => {
  try {
    const body = await request.json();
    const propertyUrl = typeof body.property_url === "string" ? body.property_url : "";
    const startDate = body.start_date;
    const endDate = body.end_date;
    const dimensions = body.dimensions;
    const allowedDimensions = new Set(["date", "query", "page", "country", "device", "searchAppearance"]);
    if (!propertyUrl || !validDate(startDate) || !validDate(endDate) ||
        startDate > endDate || Date.parse(endDate) - Date.parse(startDate) > 16 * 366 * 86400000) {
      return NextResponse.json({ success: false, error: "Provide a saved property and a valid date range (maximum 16 months)." }, { status: 400 });
    }
    if (dimensions !== undefined &&
        (!Array.isArray(dimensions) || dimensions.length > 6 ||
         dimensions.some((item: unknown) => typeof item !== "string" || !allowedDimensions.has(item)))) {
      return NextResponse.json({ success: false, error: "One or more dimensions are not supported." }, { status: 400 });
    }
    const data = await querySearchConsole({
      propertyUrl,
      startDate,
      endDate,
      dimensions,
      rowLimit: Number.isInteger(body.row_limit) ? body.row_limit : 100,
      startRow: Number.isInteger(body.start_row) ? body.start_row : 0,
      type: ["web", "image", "video", "news", "discover", "googleNews"].includes(body.search_type) ? body.search_type : "web",
    });
    return NextResponse.json({ success: true, data });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Search Console query failed." },
      { status: 502 }
    );
  }
  });
}
