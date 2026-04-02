import { z } from "zod";
import type { ToolDefinition } from "../types.js";
import { jsonResult, errorResult } from "../types.js";

const inputSchema = z.object({
  id: z.string().uuid().describe("Account ID (UUID)"),
  email: z
    .union([z.string(), z.array(z.string())])
    .describe("Single email or array of emails to notify"),
  message: z
    .union([z.string(), z.boolean()])
    .optional()
    .describe("Custom notification message, true for default, or omit for no SafeBase email"),
  notify: z
    .object({
      itemUid: z.string().optional().describe("Specific item UID for portal link"),
      productId: z.string().optional().describe("Specific product ID for portal link"),
    })
    .optional()
    .describe("Optional portal linking parameters"),
});

const tool: ToolDefinition = {
  name: "safebase_notify_account_members",
  description:
    "Send a notification to one or more account members. Optionally include a custom message and link to a specific portal item.",
  inputSchema,
  async execute(client, raw) {
    try {
      const { id, ...body } = inputSchema.parse(raw);
      const data = await client.post(`/accounts/${id}/members/notify`, body);
      return jsonResult(data);
    } catch (error) {
      return errorResult(error);
    }
  },
};

export default tool;
