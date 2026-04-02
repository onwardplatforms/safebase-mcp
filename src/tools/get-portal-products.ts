import { z } from "zod";
import type { ToolDefinition } from "../types.js";
import { jsonResult, errorResult } from "../types.js";

const inputSchema = z.object({});

const tool: ToolDefinition = {
  name: "safebase_get_portal_products",
  description:
    "Get all products composing the default Trust Center portal. Returns publicly accessible product data including cards, data items, and compliance maturity status.",
  inputSchema,
  async execute(client) {
    try {
      const data = await client.get("/portals/default/products");
      return jsonResult(data);
    } catch (error) {
      return errorResult(error);
    }
  },
};

export default tool;
