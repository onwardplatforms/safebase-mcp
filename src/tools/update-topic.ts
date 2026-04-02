import { z } from "zod";
import type { ToolDefinition } from "../types.js";
import { jsonResult, errorResult } from "../types.js";

const inputSchema = z.object({
  topicId: z.string().describe("Topic ID to update"),
  subject: z.string().optional().describe("New subject"),
  category: z
    .enum(["compliance", "vulnerabilities", "incidents", "subprocessors", "general"])
    .optional()
    .describe("New category"),
  hidden: z.boolean().optional().describe("Whether to hide the topic"),
});

const tool: ToolDefinition = {
  name: "safebase_update_topic",
  description:
    "Update a Trust Center Update topic. Only provided fields are changed.",
  inputSchema,
  async execute(client, raw) {
    try {
      const { topicId, ...body } = inputSchema.parse(raw);
      const data = await client.patch(`/tcu/topics/${topicId}`, body);
      return jsonResult(data);
    } catch (error) {
      return errorResult(error);
    }
  },
};

export default tool;
