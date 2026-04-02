import { z } from "zod";
import type { ToolDefinition } from "../types.js";
import { jsonResult, errorResult } from "../types.js";

const inputSchema = z.object({});

const tool: ToolDefinition = {
  name: "safebase_get_products",
  description:
    "Get all products for the organization. Returns product names, IDs, visibility status, cards, and data items.",
  inputSchema,
  async execute(client) {
    try {
      const data = await client.get("/products");
      return jsonResult(data);
    } catch (error) {
      return errorResult(error);
    }
  },
};

export default tool;
