import { z } from "zod";
import type { ToolDefinition } from "../types.js";
import { jsonResult, errorResult } from "../types.js";

const inputSchema = z.object({
  id: z.string().uuid().describe("Account ID (UUID) to remove members from"),
  members: z
    .array(z.string())
    .min(1)
    .describe("Array of member email addresses to remove"),
});

const tool: ToolDefinition = {
  name: "safebase_delete_account_members",
  description:
    "Remove one or more members from a SafeBase account by email address.",
  inputSchema,
  async execute(client, raw) {
    try {
      const { id, members } = inputSchema.parse(raw);
      const data = await client.delete(`/accounts/${id}/members`, { members });
      return jsonResult(data);
    } catch (error) {
      return errorResult(error);
    }
  },
};

export default tool;
