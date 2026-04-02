import { z } from "zod";
import type { ToolDefinition } from "../types.js";
import { jsonResult, errorResult } from "../types.js";

const inputSchema = z.object({
  requestId: z.string().uuid().describe("Request ID (UUID) to decline"),
  message: z
    .union([z.string(), z.boolean()])
    .optional()
    .describe("Custom decline message, true for standard decline email, or omit for no email"),
});

const tool: ToolDefinition = {
  name: "safebase_decline_access_request",
  description:
    "Decline a Trust Center access request. Optionally send a decline email with a custom or standard message.",
  inputSchema,
  async execute(client, raw) {
    try {
      const { requestId, ...body } = inputSchema.parse(raw);
      const data = await client.post(`/requests/${requestId}/decline`, body);
      return jsonResult(data);
    } catch (error) {
      return errorResult(error);
    }
  },
};

export default tool;
