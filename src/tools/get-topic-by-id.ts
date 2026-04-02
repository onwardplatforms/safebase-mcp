import { z } from "zod";
import type { ToolDefinition } from "../types.js";
import { jsonResult, errorResult } from "../types.js";

const inputSchema = z.object({
  topicId: z.string().describe("Topic ID"),
});

const tool: ToolDefinition = {
  name: "safebase_get_topic_by_id",
  description:
    "Get a single Trust Center Update topic by ID, including all its updates.",
  inputSchema,
  async execute(client, raw) {
    try {
      const { topicId } = inputSchema.parse(raw);
      const data = await client.get(`/tcu/topics/${topicId}`);
      return jsonResult(data);
    } catch (error) {
      return errorResult(error);
    }
  },
};

export default tool;
