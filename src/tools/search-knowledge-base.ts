import { z } from "zod";
import type { ToolDefinition } from "../types.js";
import { jsonResult, errorResult } from "../types.js";

const inputSchema = z.object({
  query: z.string().max(512).optional().describe("Search text (max 512 chars)"),
  products: z
    .string()
    .optional()
    .describe("Comma-separated product IDs to filter by (empty = all)"),
  pageNumber: z.number().optional().describe("Page number"),
  pageSize: z.number().optional().describe("Items per page"),
});

const tool: ToolDefinition = {
  name: "safebase_search_knowledge_base",
  description:
    "Search the SafeBase knowledge base. Returns Q&A items with source, access level, product association, and content. Supports text search and product filtering with pagination.",
  inputSchema,
  async execute(client, raw) {
    try {
      const input = inputSchema.parse(raw);
      const data = await client.get("/kb/search", input as Record<string, unknown>);
      return jsonResult(data);
    } catch (error) {
      return errorResult(error);
    }
  },
};

export default tool;
