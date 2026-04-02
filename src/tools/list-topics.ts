import { z } from "zod";
import type { ToolDefinition } from "../types.js";
import { jsonResult, errorResult } from "../types.js";

const inputSchema = z.object({});

const tool: ToolDefinition = {
  name: "safebase_list_topics",
  description:
    "List all Trust Center Update topics. Each topic includes its subject, category, visibility, timestamps, and nested updates.",
  inputSchema,
  async execute(client) {
    try {
      const data = await client.get("/tcu/topics/");
      return jsonResult(data);
    } catch (error) {
      return errorResult(error);
    }
  },
};

export default tool;
