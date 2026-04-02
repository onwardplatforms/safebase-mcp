import { z } from "zod";
import type { ToolDefinition } from "../types.js";
import { jsonResult, errorResult } from "../types.js";

const inputSchema = z.object({});

const tool: ToolDefinition = {
  name: "safebase_get_organization",
  description:
    "Get the current SafeBase organization details including name, primary domain, and custom Trust Center domain.",
  inputSchema,
  async execute(client) {
    try {
      const data = await client.get("/organizations");
      return jsonResult(data);
    } catch (error) {
      return errorResult(error);
    }
  },
};

export default tool;
