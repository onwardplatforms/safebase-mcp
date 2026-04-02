import { z } from "zod";
import type { ToolDefinition } from "../types.js";
import { jsonResult, errorResult } from "../types.js";

const inputSchema = z.object({
  id: z.string().uuid().describe("Account ID (UUID)"),
});

const tool: ToolDefinition = {
  name: "safebase_get_account_page_url",
  description:
    "Get the private Trust Center sharing page URL for an account. Use this to generate a direct link for sharing with account members.",
  inputSchema,
  async execute(client, raw) {
    try {
      const { id } = inputSchema.parse(raw);
      const data = await client.get(`/accounts/${id}/url`);
      return jsonResult(data);
    } catch (error) {
      return errorResult(error);
    }
  },
};

export default tool;
