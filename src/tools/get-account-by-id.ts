import { z } from "zod";
import type { ToolDefinition } from "../types.js";
import { jsonResult, errorResult } from "../types.js";

const inputSchema = z.object({
  id: z.string().uuid().describe("Account ID (UUID)"),
});

const tool: ToolDefinition = {
  name: "safebase_get_account_by_id",
  description:
    "Get a single SafeBase account by its ID. Returns full account details including name, domains, review status, member count, NDA status, and timestamps.",
  inputSchema,
  async execute(client, raw) {
    try {
      const { id } = inputSchema.parse(raw);
      const data = await client.get(`/accounts/${id}`);
      return jsonResult(data);
    } catch (error) {
      return errorResult(error);
    }
  },
};

export default tool;
