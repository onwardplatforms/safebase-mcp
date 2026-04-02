import { z } from "zod";
import type { ToolDefinition } from "../types.js";
import { jsonResult, errorResult } from "../types.js";

const inputSchema = z.object({
  id: z.string().uuid().describe("Account ID (UUID) to delete"),
});

const tool: ToolDefinition = {
  name: "safebase_delete_account",
  description: "Permanently delete a SafeBase account by ID. This action cannot be undone.",
  inputSchema,
  async execute(client, raw) {
    try {
      const { id } = inputSchema.parse(raw);
      const data = await client.delete(`/accounts/${id}`);
      return jsonResult(data);
    } catch (error) {
      return errorResult(error);
    }
  },
};

export default tool;
