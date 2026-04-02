import { z } from "zod";
import type { ToolDefinition } from "../types.js";
import { jsonResult, errorResult } from "../types.js";

const inputSchema = z.object({
  id: z.string().describe("KB entry ID to update"),
  question: z.string().optional().describe("Updated question text"),
  answer: z.string().nullable().optional().describe("Updated answer or null to remove"),
  comment: z.string().nullable().optional().describe("Updated comment or null to remove"),
  accessLevel: z
    .enum(["public", "private", "internal"])
    .optional()
    .describe("Updated access level"),
});

const tool: ToolDefinition = {
  name: "safebase_update_kb_entry",
  description:
    "Update an existing knowledge base entry. Only provided fields are changed. Set answer or comment to null to remove them.",
  inputSchema,
  async execute(client, raw) {
    try {
      const { id, ...body } = inputSchema.parse(raw);
      const data = await client.patch(`/kb/entries/${id}/`, body);
      return jsonResult(data);
    } catch (error) {
      return errorResult(error);
    }
  },
};

export default tool;
