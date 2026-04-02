import { z } from "zod";
import type { ToolDefinition } from "../types.js";
import { jsonResult, errorResult } from "../types.js";

const inputSchema = z.object({
  topicId: z.string().describe("Parent topic ID"),
  message: z.string().describe("Update message content (required)"),
  channels: z
    .object({
      statusPage: z
        .boolean()
        .optional()
        .describe("Publish on the Trust Center Updates Card"),
      statusPageAudience: z
        .enum(["public", "private"])
        .optional()
        .describe("Audience if statusPage is true: 'public' for all, 'private' for account members"),
      email: z
        .object({
          subscribers: z.boolean().optional().describe("Send to subscribers"),
          audience: z
            .object({
              emails: z.array(z.string()).optional().describe("Specific email addresses to send to"),
            })
            .optional(),
        })
        .optional()
        .describe("Email channel configuration"),
    })
    .describe("Publishing channels (at least one channel must be specified)"),
});

const tool: ToolDefinition = {
  name: "safebase_create_update",
  description:
    "Create a new update under a Trust Center topic. Requires a message and at least one publishing channel (statusPage and/or email). Can notify subscribers and specific email addresses.",
  inputSchema,
  async execute(client, raw) {
    try {
      const { topicId, ...body } = inputSchema.parse(raw);
      const data = await client.post(`/tcu/topics/${topicId}/updates`, body);
      return jsonResult(data);
    } catch (error) {
      return errorResult(error);
    }
  },
};

export default tool;
