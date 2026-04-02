import { z } from "zod";
import type { ToolDefinition } from "../types.js";
import { jsonResult, errorResult } from "../types.js";

const inputSchema = z.object({
  name: z.string().optional().describe("Filter by account name"),
  member: z.string().optional().describe("Filter by member email"),
  domain: z.string().optional().describe("Filter by domain name (e.g. safebase.io)"),
  sfdcAccountId: z.string().optional().describe("Salesforce Account ID"),
  reviewStatus: z
    .enum(["not_started", "in_progress", "completed", "other", "inactive"])
    .optional()
    .describe("Filter by review status"),
  sortField: z.enum(["lastSeen"]).optional().describe("Sort field"),
  sortDirection: z.enum(["asc", "desc"]).optional().describe("Sort direction"),
  pageNumber: z.number().int().min(1).max(500).optional().describe("Page number (1-500)"),
  pageSize: z.number().int().min(1).max(100).optional().describe("Results per page (1-100)"),
});

const tool: ToolDefinition = {
  name: "safebase_get_accounts",
  description:
    "List SafeBase accounts with optional filters. Filters use AND logic. Returns paginated results with account details including name, domains, review status, member count, and NDA status.",
  inputSchema,
  async execute(client, raw) {
    try {
      const input = inputSchema.parse(raw);
      const data = await client.get("/accounts", input as Record<string, unknown>);
      return jsonResult(data);
    } catch (error) {
      return errorResult(error);
    }
  },
};

export default tool;
