import { z } from "zod";
import type { ToolDefinition } from "../types.js";
import { jsonResult, errorResult } from "../types.js";

const memberSchema = z.object({
  email: z.string().describe("Member email (required)"),
  firstName: z.string().optional().describe("First name (required if name not set)"),
  lastName: z.string().optional().describe("Last name (required if name not set)"),
});

const inputSchema = z.object({
  id: z.string().uuid().describe("Account ID (UUID) to add members to"),
  members: z.array(memberSchema).min(1).describe("Array of members to add (min 1)"),
  message: z
    .union([z.string(), z.boolean()])
    .optional()
    .describe("Custom invite message string, true for default email, or omit for no email"),
});

const tool: ToolDefinition = {
  name: "safebase_add_account_members",
  description:
    "Add one or more members to a SafeBase account. Each member needs an email and first/last name. Optionally send an invitation email with a custom message.",
  inputSchema,
  async execute(client, raw) {
    try {
      const { id, ...body } = inputSchema.parse(raw);
      const data = await client.post(`/accounts/${id}/members`, body);
      return jsonResult(data);
    } catch (error) {
      return errorResult(error);
    }
  },
};

export default tool;
