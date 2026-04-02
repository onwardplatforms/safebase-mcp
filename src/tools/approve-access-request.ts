import { z } from "zod";
import type { ToolDefinition } from "../types.js";
import { jsonResult, errorResult } from "../types.js";

const inputSchema = z.object({
  requestId: z.string().uuid().describe("Request ID (UUID) to approve"),
  accountId: z
    .string()
    .uuid()
    .optional()
    .describe("Existing account ID to approve under (provide this OR account, not both)"),
  account: z
    .object({
      name: z.string().describe("New account name"),
      description: z.string().optional(),
      domains: z.array(z.string()).max(100).optional(),
      sfdcAccountId: z.string().optional(),
      permissionProfileIds: z.array(z.string()).optional(),
      reviewStatus: z
        .enum(["not_started", "in_progress", "completed", "other", "inactive"])
        .optional(),
      accessExpiresAt: z.string().nullable().optional(),
      ndaProvider: z.enum(["none", "clickwrap", "docusign", "override"]).optional(),
    })
    .optional()
    .describe("New account details to create and approve under (provide this OR accountId, not both)"),
});

const tool: ToolDefinition = {
  name: "safebase_approve_access_request",
  description:
    "Approve a Trust Center access request. Either provide an existing accountId to add the requester to, or provide account details to create a new account.",
  inputSchema,
  async execute(client, raw) {
    try {
      const { requestId, ...body } = inputSchema.parse(raw);
      const data = await client.post(`/requests/${requestId}/approve`, body);
      return jsonResult(data);
    } catch (error) {
      return errorResult(error);
    }
  },
};

export default tool;
