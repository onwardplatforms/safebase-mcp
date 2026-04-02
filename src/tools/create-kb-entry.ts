import { z } from "zod";
import type { ToolDefinition } from "../types.js";
import { jsonResult, errorResult } from "../types.js";

const inputSchema = z.object({
  question: z.string().describe("The question/content for the KB entry (required)"),
  answer: z.string().nullable().optional().describe("Answer text or null"),
  comment: z.string().nullable().optional().describe("Internal comment or null"),
  accessLevel: z
    .enum(["public", "private", "internal"])
    .optional()
    .describe("Access level (defaults to 'internal')"),
});

const tool: ToolDefinition = {
  name: "safebase_create_kb_entry",
  description:
    "Create a new knowledge base entry in SafeBase. Requires a question. Optionally set an answer, comment, and access level (public/private/internal, defaults to internal).",
  inputSchema,
  async execute(client, raw) {
    try {
      const input = inputSchema.parse(raw);
      const data = await client.post("/kb/entries", input);
      return jsonResult(data);
    } catch (error) {
      return errorResult(error);
    }
  },
};

export default tool;
