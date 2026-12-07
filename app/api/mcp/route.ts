import { createMcpHandler } from "mcp-handler";
import { z } from "zod";
import {
  authenticateConnectorRequest,
  runAsConnectorUser,
  listSearchConsoleSites,
  querySearchConsole,
} from "@/lib/search-console/client";

export const runtime = "nodejs";

const propertyAndRange = {
  property_url: z.string().min(1).describe("Exact Search Console site URL, for example sc-domain:example.com."),
  start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  end_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
};

function textResult(data: unknown) {
  return {
    content: [{ type: "text" as const, text: JSON.stringify(data) }],
    structuredContent: data as Record<string, unknown>,
  };
}

function aggregate(rows: Array<{ clicks?: number; impressions?: number; ctr?: number; position?: number }>) {
  const clicks = rows.reduce((sum, row) => sum + (row.clicks ?? 0), 0);
  const impressions = rows.reduce((sum, row) => sum + (row.impressions ?? 0), 0);
  const weightedPosition = rows.reduce(
    (sum, row) => sum + (row.position ?? 0) * (row.impressions ?? 0),
    0
  );
  return {
    clicks,
    impressions,
    ctr: impressions ? clicks / impressions : 0,
    position: impressions ? weightedPosition / impressions : 0,
  };
}

function percentChange(current: number, previous: number) {
  return previous === 0 ? null : ((current - previous) / previous) * 100;
}

function createHandler() {
  return createMcpHandler((server) => {

  server.registerTool(
    "list_sites",
    {
      description: "List every Google Search Console property accessible to the connected Google account.",
      inputSchema: z.object({}),
    },
    async () => textResult(await listSearchConsoleSites())
  );

  server.registerTool(
    "get_search_performance",
    {
      description: "Retrieve Search Console clicks, impressions, CTR and average position for a property and date range. Optional dimensions: date, query, page, country, device, searchAppearance.",
      inputSchema: z.object({
        ...propertyAndRange,
        dimensions: z.array(z.enum(["date", "query", "page", "country", "device", "searchAppearance"])).max(6).optional(),
        row_limit: z.number().int().min(1).max(25000).default(100),
        start_row: z.number().int().min(0).default(0),
        search_type: z.enum(["web", "image", "video", "news", "discover", "googleNews"]).default("web"),
      }),
    },
    async ({ property_url, start_date, end_date, dimensions, row_limit, start_row, search_type }) =>
      textResult(await querySearchConsole({
        propertyUrl: property_url,
        startDate: start_date,
        endDate: end_date,
        dimensions,
        rowLimit: row_limit,
        startRow: start_row,
        type: search_type,
      }))
  );

  server.registerTool(
    "compare_periods",
    {
      description: "Compare Search Console clicks, impressions, CTR and average position between two date ranges for one property.",
      inputSchema: z.object({
        property_url: z.string().min(1),
        current_start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        current_end_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        previous_start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        previous_end_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        search_type: z.enum(["web", "image", "video", "news", "discover", "googleNews"]).default("web"),
      }),
    },
    async ({ property_url, current_start_date, current_end_date, previous_start_date, previous_end_date, search_type }) => {
      const [current, previous] = await Promise.all([
        querySearchConsole({
          propertyUrl: property_url,
          startDate: current_start_date,
          endDate: current_end_date,
          dimensions: [],
          type: search_type,
        }),
        querySearchConsole({
          propertyUrl: property_url,
          startDate: previous_start_date,
          endDate: previous_end_date,
          dimensions: [],
          type: search_type,
        }),
      ]);
      const currentMetrics = aggregate(current.rows);
      const previousMetrics = aggregate(previous.rows);
      return textResult({
        property_url,
        current_period: { start_date: current_start_date, end_date: current_end_date, ...currentMetrics },
        previous_period: { start_date: previous_start_date, end_date: previous_end_date, ...previousMetrics },
        change: {
          clicks: currentMetrics.clicks - previousMetrics.clicks,
          clicks_percent: percentChange(currentMetrics.clicks, previousMetrics.clicks),
          impressions: currentMetrics.impressions - previousMetrics.impressions,
          impressions_percent: percentChange(currentMetrics.impressions, previousMetrics.impressions),
          ctr_percentage_points: (currentMetrics.ctr - previousMetrics.ctr) * 100,
          position_change: currentMetrics.position - previousMetrics.position,
        },
      });
    }
  );

  const breakdownTool = (
    name: "get_top_queries" | "get_top_pages" | "get_country_breakdown" | "get_device_breakdown",
    dimension: "query" | "page" | "country" | "device",
    description: string
  ) => {
    server.registerTool(
      name,
      {
        description,
        inputSchema: z.object({
          ...propertyAndRange,
          limit: z.number().int().min(1).max(1000).default(100),
          search_type: z.enum(["web", "image", "video", "news", "discover", "googleNews"]).default("web"),
        }),
      },
      async ({ property_url, start_date, end_date, limit, search_type }) =>
        textResult(await querySearchConsole({
          propertyUrl: property_url,
          startDate: start_date,
          endDate: end_date,
          dimensions: [dimension],
          rowLimit: limit,
          type: search_type,
        }))
    );
  };

  breakdownTool("get_top_queries", "query", "Return the leading search queries and their clicks, impressions, CTR and average position.");
  breakdownTool("get_top_pages", "page", "Return the leading pages and their clicks, impressions, CTR and average position.");
  breakdownTool("get_country_breakdown", "country", "Break down Search Console performance by country.");
  breakdownTool("get_device_breakdown", "device", "Break down Search Console performance by device.");

}, { serverInfo: { name: "seo-intelligence-connector", version: "0.1.0" } });
}

async function handle(request: Request) {
  const userId = await authenticateConnectorRequest(request);
  if (!userId) {
    return Response.json(
      { jsonrpc: "2.0", error: { code: -32001, message: "Unauthorized. A valid Supabase OAuth access token is required." }, id: null },
      { status: 401, headers: { "WWW-Authenticate": 'Bearer realm="SEO Intelligence", resource_metadata="https://www.glawnaturale.com/.well-known/oauth-protected-resource/api/mcp"' } }
    );
  }
  return runAsConnectorUser(userId, () => createHandler()(request));
}

export const GET = handle;
export const POST = handle;
export const DELETE = handle;
