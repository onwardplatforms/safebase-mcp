import { z } from "zod";
import type { ToolDefinition } from "../types.js";
import { jsonResult, errorResult } from "../types.js";

const ndaDocusignSchema = z.object({
  ndaRecipientFirstName: z.string().describe("DocuSign recipient first name"),
  ndaRecipientLastName: z.string().describe("DocuSign recipient last name"),
  ndaRecipientEmail: z.string().describe("DocuSign recipient email"),
});

const inputSchema = z.object({
  id: z.string().uuid().describe("Account ID (UUID) to edit"),
  name: z.string().optional().describe("New account name"),
  description: z.string().optional().describe("New description"),
  sfdcAccountId: z.string().optional().describe("Salesforce Account ID"),
  ndaProvider: z
    .enum(["none", "clickwrap", "docusign", "override"])
    .optional()
    .describe("NDA provider type"),
  ndaDocusign: ndaDocusignSchema
    .optional()
    .describe("Required if ndaProvider is 'docusign'"),
  accessExpiresAt: z
    .string()
    .nullable()
    .optional()
    .describe("ISO-8601 expiration datetime or null for no expiration"),
});

const tool: ToolDefinition = {
  name: "safebase_edit_account",
  description:
    "Update fields on an existing SafeBase account. Only provided fields are changed. Set accessExpiresAt to null to remove expiration.",
  inputSchema,
  async execute(client, raw) {
    try {
      const { id, ...body } = inputSchema.parse(raw);
      const data = await client.patch(`/accounts/${id}`, body);
      return jsonResult(data);
    } catch (error) {
      return errorResult(error);
    }
  },
};

export default tool;
