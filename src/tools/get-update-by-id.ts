import { z } from "zod";
import type { ToolDefinition } from "../types.js";
import { jsonResult, errorResult } from "../types.js";

const inputSchema = z.object({
  topicId: z.string().describe("Parent topic ID"),
  updateId: z.string().describe("Update ID"),
});

const tool: ToolDefinition = {
  name: "safebase_get_update_by_id",
  description: "Get a single Trust Center update by its ID.",
  inputSchema,
  async execute(client, raw) {
    try {
      const { topicId, updateId } = inputSchema.parse(raw);
      const data = await client.get(`/tcu/topics/${topicId}/updates/${updateId}`);
      return jsonResult(data);
    } catch (error) {
      return errorResult(error);
    }
  },
};

export default tool;
