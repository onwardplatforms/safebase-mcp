import { z } from "zod";
import type { ToolDefinition } from "../types.js";
import { jsonResult, errorResult } from "../types.js";

const inputSchema = z.object({
  email: z.string().optional().describe("Filter by member email"),
  sfdcAccountId: z.string().optional().describe("Salesforce Account ID"),
});

const tool: ToolDefinition = {
  name: "safebase_search_account_members",
  description:
    "Search for account members across all accounts by email or Salesforce Account ID. Returns member details including which account they belong to.",
  inputSchema,
  async execute(client, raw) {
    try {
      const input = inputSchema.parse(raw);
      const data = await client.get("/accounts/members", input as Record<string, unknown>);
      return jsonResult(data);
    } catch (error) {
      return errorResult(error);
    }
  },
};

export default tool;
