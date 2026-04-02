import { z } from "zod";
import type { ToolDefinition } from "../types.js";
import { jsonResult, errorResult } from "../types.js";

const inputSchema = z.object({
  topicId: z.string().describe("Topic ID to delete"),
});

const tool: ToolDefinition = {
  name: "safebase_delete_topic",
  description:
    "Permanently delete a Trust Center Update topic and all its updates. This cannot be undone.",
  inputSchema,
  async execute(client, raw) {
    try {
      const { topicId } = inputSchema.parse(raw);
      const data = await client.delete(`/tcu/topics/${topicId}`);
      return jsonResult(data);
    } catch (error) {
      return errorResult(error);
    }
  },
};

export default tool;
