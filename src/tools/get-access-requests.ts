import { z } from "zod";
import type { ToolDefinition } from "../types.js";
import { jsonResult, errorResult } from "../types.js";

const inputSchema = z.object({
  status: z
    .enum(["pending", "approved", "declined"])
    .optional()
    .describe("Filter by request status"),
});

const tool: ToolDefinition = {
  name: "safebase_get_access_requests",
  description:
    "List Trust Center access requests. Optionally filter by status (pending, approved, declined). Returns requester name, email, company, status, and timestamp.",
  inputSchema,
  async execute(client, raw) {
    try {
      const input = inputSchema.parse(raw);
      const data = await client.get("/requests", input as Record<string, unknown>);
      return jsonResult(data);
    } catch (error) {
      return errorResult(error);
    }
  },
};

export default tool;
