import { z } from "zod";
import type { ToolDefinition } from "../types.js";
import { jsonResult, errorResult } from "../types.js";

const inputSchema = z.object({});

const tool: ToolDefinition = {
  name: "safebase_get_organization_nda_settings",
  description:
    "Get the organization's NDA configuration including default provider, enabled providers, and whether member is required for NDA.",
  inputSchema,
  async execute(client) {
    try {
      const data = await client.get("/organizations/nda");
      return jsonResult(data);
    } catch (error) {
      return errorResult(error);
    }
  },
};

export default tool;
