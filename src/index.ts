#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { SafeBaseClient } from "./client.js";
import { tools } from "./tools/index.js";

const SERVER_NAME = "safebase-mcp";
const SERVER_VERSION = "1.0.0";

const INSTRUCTIONS = `SafeBase MCP Server — manages Trust Center accounts, members, knowledge base, access requests, questionnaires, and trust center updates.

- To find accounts: use safebase_get_accounts with filters
- To manage members: first get the account ID, then use the member tools
- To search Q&A: use safebase_search_knowledge_base
- To handle access requests: list with safebase_get_access_requests, then approve/decline
- To publish trust center updates: create a topic first, then add updates to it
- Questionnaire upload requires a local file path`;

async function main() {
  const apiKey = process.env.SAFEBASE_API_KEY;
  if (!apiKey) {
    console.error("Error: SAFEBASE_API_KEY environment variable is required");
    process.exit(1);
  }

  const client = new SafeBaseClient(apiKey);

  const server = new McpServer(
    { name: SERVER_NAME, version: SERVER_VERSION },
    { instructions: INSTRUCTIONS },
  );

  for (const tool of tools) {
    server.tool(
      tool.name,
      tool.description,
      tool.inputSchema.shape,
      async (input: Record<string, unknown>) => tool.execute(client, input),
    );
  }

  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
