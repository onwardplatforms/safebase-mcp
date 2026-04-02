import { z } from "zod";
import type { ToolDefinition } from "../types.js";
import { jsonResult, errorResult } from "../types.js";

const inputSchema = z.object({
  topicId: z.string().describe("Parent topic ID"),
  updateId: z.string().describe("Update ID to edit"),
  message: z.string().describe("New message content"),
});

const tool: ToolDefinition = {
  name: "safebase_edit_update",
  description: "Edit the message of an existing Trust Center update.",
  inputSchema,
  async execute(client, raw) {
    try {
      const { topicId, updateId, message } = inputSchema.parse(raw);
      const data = await client.patch(`/tcu/topics/${topicId}/updates/${updateId}`, { message });
      return jsonResult(data);
    } catch (error) {
      return errorResult(error);
    }
  },
};

export default tool;
