import { z } from "zod";
import type { ToolDefinition } from "../types.js";
import { jsonResult, errorResult } from "../types.js";

const inputSchema = z.object({
  id: z.string().uuid().describe("Questionnaire ID (UUID)"),
});

const tool: ToolDefinition = {
  name: "safebase_get_completed_questionnaire",
  description:
    "Get a signed download URL for a completed questionnaire. The URL is valid for 60 minutes.",
  inputSchema,
  async execute(client, raw) {
    try {
      const { id } = inputSchema.parse(raw);
      const data = await client.get(`/questionnaires/${id}/`);
      return jsonResult(data);
    } catch (error) {
      return errorResult(error);
    }
  },
};

export default tool;
