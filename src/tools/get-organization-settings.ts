import { z } from "zod";
import type { ToolDefinition } from "../types.js";
import { jsonResult, errorResult } from "../types.js";

const inputSchema = z.object({});

const tool: ToolDefinition = {
  name: "safebase_get_organization_settings",
  description:
    "Get full organization settings including NDA config, permission profiles (with IDs and names), and default access expiration.",
  inputSchema,
  async execute(client) {
    try {
      const data = await client.get("/organizations/settings");
      return jsonResult(data);
    } catch (error) {
      return errorResult(error);
    }
  },
};

export default tool;
