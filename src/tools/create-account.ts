import { z } from "zod";
import type { ToolDefinition } from "../types.js";
import { jsonResult, errorResult } from "../types.js";

const ndaDocusignSchema = z.object({
  ndaRecipientFirstName: z.string().describe("DocuSign recipient first name"),
  ndaRecipientLastName: z.string().describe("DocuSign recipient last name"),
  ndaRecipientEmail: z.string().describe("DocuSign recipient email"),
});

const inputSchema = z.object({
  name: z.string().describe("Account name (required)"),
  description: z.string().optional().describe("Account description"),
  domains: z.array(z.string()).max(100).optional().describe("Associated domains (max 100)"),
  sfdcAccountId: z.string().optional().describe("Salesforce Account ID"),
  permissionProfileIds: z
    .array(z.string())
    .optional()
    .describe("Permission profile UUIDs"),
  reviewStatus: z
    .enum(["not_started", "in_progress", "completed", "other", "inactive"])
    .optional()
    .describe("Review status"),
  accessExpiresAt: z
    .string()
    .nullable()
    .optional()
    .describe("ISO-8601 expiration datetime or null for no expiration"),
  ndaProvider: z
    .enum(["none", "clickwrap", "docusign", "override"])
    .optional()
    .describe("NDA provider type"),
  ndaDocusign: ndaDocusignSchema
    .optional()
    .describe("Required if ndaProvider is 'docusign'"),
});

const tool: ToolDefinition = {
  name: "safebase_create_account",
  description:
    "Create a new SafeBase account. Requires a name. Optionally set domains, review status, NDA provider, permission profiles, and access expiration.",
  inputSchema,
  async execute(client, raw) {
    try {
      const input = inputSchema.parse(raw);
      const data = await client.post("/accounts", { input });
      return jsonResult(data);
    } catch (error) {
      return errorResult(error);
    }
  },
};

export default tool;
