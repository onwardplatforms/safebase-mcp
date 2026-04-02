import { z } from "zod";
import type { ToolDefinition } from "../types.js";
import { jsonResult, errorResult } from "../types.js";

const inputSchema = z.object({
  topicId: z.string().describe("Parent topic ID"),
  updateId: z.string().describe("Update ID to delete"),
});

const tool: ToolDefinition = {
  name: "safebase_delete_update",
  description: "Permanently delete a Trust Center update. This cannot be undone.",
  inputSchema,
  async execute(client, raw) {
    try {
      const { topicId, updateId } = inputSchema.parse(raw);
      const data = await client.delete(`/tcu/topics/${topicId}/updates/${updateId}`);
      return jsonResult(data);
    } catch (error) {
      return errorResult(error);
    }
  },
};

export default tool;
