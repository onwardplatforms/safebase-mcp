import { z } from "zod";
import type { ToolDefinition } from "../types.js";
import { jsonResult, errorResult } from "../types.js";

const inputSchema = z.object({});

const tool: ToolDefinition = {
  name: "safebase_get_organization_member_me",
  description:
    "Get the profile of the currently authenticated organization member (user ID, name, picture).",
  inputSchema,
  async execute(client) {
    try {
      const data = await client.get("/organizations/members/me");
      return jsonResult(data);
    } catch (error) {
      return errorResult(error);
    }
  },
};

export default tool;
