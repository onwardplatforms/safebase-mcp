import { z } from "zod";
import type { ToolDefinition } from "../types.js";
import { jsonResult, errorResult } from "../types.js";

const inputSchema = z.object({
  subject: z.string().describe("Topic subject/title (required)"),
  category: z
    .enum(["compliance", "vulnerabilities", "incidents", "subprocessors", "general"])
    .describe("Topic category (required)"),
  hidden: z.boolean().optional().describe("Whether to hide the topic (defaults to false)"),
});

const tool: ToolDefinition = {
  name: "safebase_create_topic",
  description:
    "Create a new Trust Center Update topic. Requires a subject and category. Topics group related updates for the Trust Center.",
  inputSchema,
  async execute(client, raw) {
    try {
      const input = inputSchema.parse(raw);
      const data = await client.post("/tcu/topics/", input);
      return jsonResult(data);
    } catch (error) {
      return errorResult(error);
    }
  },
};

export default tool;
