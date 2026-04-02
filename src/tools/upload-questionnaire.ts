import { z } from "zod";
import { readFile } from "node:fs/promises";
import { basename } from "node:path";
import type { ToolDefinition } from "../types.js";
import { jsonResult, errorResult } from "../types.js";

const inputSchema = z.object({
  filePath: z.string().describe("Local file path to the questionnaire (xlsx, pdf, docx, csv, json, or txt)"),
  accountId: z.string().uuid().describe("Account ID (UUID) to associate the questionnaire with"),
  productId: z
    .string()
    .optional()
    .describe("Product ID (required for multi-product organizations)"),
  dueDate: z
    .string()
    .optional()
    .describe("Due date in ISO-8601 format (e.g. 2025-12-31T23:59:59Z)"),
});

const tool: ToolDefinition = {
  name: "safebase_upload_questionnaire",
  description:
    "Upload a questionnaire file to SafeBase for automated processing. Supports xlsx, pdf, docx, csv, json, and plain text files. Requires an account ID and optionally a product ID and due date.",
  inputSchema,
  async execute(client, raw) {
    try {
      const input = inputSchema.parse(raw);
      const fileBuffer = await readFile(input.filePath);
      const fileName = basename(input.filePath);

      const formData = new FormData();
      formData.append("qnr", new Blob([fileBuffer]), fileName);
      formData.append("accountId", input.accountId);
      if (input.productId) formData.append("productId", input.productId);
      if (input.dueDate) formData.append("dueDate", input.dueDate);

      const data = await client.postFormData("/questionnaires/", formData);
      return jsonResult(data);
    } catch (error) {
      return errorResult(error);
    }
  },
};

export default tool;
