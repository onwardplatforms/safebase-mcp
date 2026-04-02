# SafeBase MCP Server — Software Specification

## Overview

An MCP (Model Context Protocol) server that exposes the [SafeBase by Drata API](https://docs.safebase.io/) as MCP tools. Built in TypeScript using the official `@modelcontextprotocol/sdk` and designed for use with Claude Code, Claude Desktop, or any MCP-compatible client.

## Research & Prior Art

| Repo | Notes |
|------|-------|
| [sderosiaux/drata-mcp](https://github.com/sderosiaux/drata-mcp) | Community Drata MCP in Python. Clean 2-file structure (`client.py` + `server.py`), pagination helper, enriched tool responses. |
| [vineethkrishnan/mcp-pool](https://github.com/vineethkrishnan/mcp-pool) | TS monorepo wrapping 11 SaaS APIs (Stripe, Sentry, etc.). 3-layer arch: tools → services → common. Zod schemas, response formatting. |
| [iceener/linear-streamable-mcp-server](https://github.com/iceener/linear-streamable-mcp-server) | Most sophisticated TS MCP server reviewed. Separate schemas/, tools/, services/ dirs. Dual-runtime (Node + CF Workers). |
| [EvilFreelancer/openapi-to-mcp](https://github.com/EvilFreelancer/openapi-to-mcp) | Generic OpenAPI→MCP converter. Auto-generates tools from spec. Good error handling patterns. |
| [github/github-mcp-server](https://github.com/github/github-mcp-server) | Official GitHub MCP (Go). Toolset grouping with enable/disable flags. |
| [punkpeye/fastmcp](https://github.com/punkpeye/fastmcp) | TS framework wrapping official SDK. Simplified `addTool()` pattern. |

**Key takeaway:** No SafeBase MCP server exists. This is greenfield. The best TS patterns converge on: one tool per file, Zod input schemas, a thin API client layer, and the official `@modelcontextprotocol/sdk`.

---

## Architecture

### Design Principles

1. **One tool per file** — Each tool lives in its own file. Changing a tool means changing one file.
2. **Auto-registration** — Tools export a standard shape. The server entry point discovers and registers them.
3. **Thin API client** — A single `SafeBaseClient` class handles auth, HTTP, and pagination. Tools call client methods.
4. **Zod for input validation** — Every tool defines its input schema with Zod. The MCP SDK uses these directly.
5. **Stdio transport** — Standard MCP stdio transport for CLI usage. Easy to add HTTP/SSE later.

### Project Structure

```
safebase-mcp/
├── package.json
├── tsconfig.json
├── README.md
├── safebase-api-spec.yaml      # OpenAPI spec (already created)
├── SPEC.md                     # This file
└── src/
    ├── index.ts                # Entry point — creates server, registers tools, starts stdio
    ├── client.ts               # SafeBaseClient — HTTP client for the SafeBase API
    ├── types.ts                # Shared TypeScript types (API response shapes)
    ├── errors.ts               # Error formatting helpers
    └── tools/
        ├── index.ts            # Auto-discovers and exports all tools from this directory
        │
        │  # ── Accounts ──
        ├── get-accounts.ts
        ├── create-account.ts
        ├── get-account-by-id.ts
        ├── delete-account.ts
        ├── edit-account.ts
        ├── get-account-page-url.ts
        │
        │  # ── Account Members ──
        ├── search-account-members.ts
        ├── add-account-members.ts
        ├── delete-account-members.ts
        ├── notify-account-members.ts
        │
        │  # ── Knowledge Base ──
        ├── search-knowledge-base.ts
        ├── create-kb-entry.ts
        ├── update-kb-entry.ts
        │
        │  # ── Requests ──
        ├── get-access-requests.ts
        ├── approve-access-request.ts
        ├── decline-access-request.ts
        │
        │  # ── Organization ──
        ├── get-organization.ts
        ├── get-organization-nda-settings.ts
        ├── get-organization-settings.ts
        ├── get-organization-member-me.ts
        │
        │  # ── Portals ──
        ├── get-portal-products.ts
        │
        │  # ── Questionnaires ──
        ├── upload-questionnaire.ts
        ├── get-completed-questionnaire.ts
        │
        │  # ── Trust Center Updates ──
        ├── list-topics.ts
        ├── create-topic.ts
        ├── get-topic-by-id.ts
        ├── update-topic.ts
        ├── delete-topic.ts
        ├── create-update.ts
        ├── get-update-by-id.ts
        ├── edit-update.ts
        └── delete-update.ts
```

---

## Tool Contract

Every tool file exports a single object conforming to this shape:

```typescript
import { z } from "zod";
import { SafeBaseClient } from "../client.js";

export interface ToolDefinition {
  name: string;                          // e.g. "safebase_get_accounts"
  description: string;                   // Human-readable, shown to the LLM
  inputSchema: z.ZodType;               // Zod schema for input validation
  execute: (client: SafeBaseClient, input: unknown) => Promise<ToolResult>;
}

export interface ToolResult {
  content: Array<{ type: "text"; text: string }>;
  isError?: boolean;
}
```

### Example tool file (`tools/get-accounts.ts`)

```typescript
import { z } from "zod";
import type { ToolDefinition } from "./index.js";

const inputSchema = z.object({
  name: z.string().optional().describe("Filter by account name"),
  member: z.string().optional().describe("Filter by member email"),
  domain: z.string().optional().describe("Filter by domain name"),
  reviewStatus: z.enum(["not_started", "in_progress", "completed", "other", "inactive"]).optional(),
  pageNumber: z.number().int().min(1).max(500).optional(),
  pageSize: z.number().int().min(1).max(100).optional(),
});

const tool: ToolDefinition = {
  name: "safebase_get_accounts",
  description: "List accounts with optional filters (name, member email, domain, review status). Filters use AND logic.",
  inputSchema,
  async execute(client, raw) {
    const input = inputSchema.parse(raw);
    const data = await client.get("/accounts", input);
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  },
};

export default tool;
```

---

## Tool Registration (`tools/index.ts`)

Dynamically imports all sibling tool files and exports them as an array:

```typescript
// Each tool file has a `export default tool` conforming to ToolDefinition.
// This file re-exports them as a flat array for the server entry point.

import getAccounts from "./get-accounts.js";
import createAccount from "./create-account.js";
// ... all other tools

export type { ToolDefinition, ToolResult };

export const tools: ToolDefinition[] = [
  getAccounts,
  createAccount,
  // ... all other tools
];
```

---

## Server Entry Point (`index.ts`)

```typescript
// 1. Read SAFEBASE_API_KEY from env
// 2. Create SafeBaseClient
// 3. Create MCP Server
// 4. Register each tool from tools/index.ts
// 5. Start stdio transport
```

Responsibilities:
- Validates `SAFEBASE_API_KEY` env var is present
- Instantiates `SafeBaseClient` once
- Loops over the `tools` array and calls `server.tool(name, description, schema, handler)` for each
- Connects `StdioServerTransport`
- Sets server metadata: `name: "safebase-mcp"`, `version` from package.json

---

## API Client (`client.ts`)

A single class that handles all HTTP communication with SafeBase.

```typescript
class SafeBaseClient {
  private baseUrl = "https://app.safebase.io/api/ext/v1/rest";
  private apiKey: string;

  constructor(apiKey: string);

  // Core HTTP methods
  async get<T>(path: string, params?: Record<string, unknown>): Promise<T>;
  async post<T>(path: string, body?: unknown): Promise<T>;
  async patch<T>(path: string, body?: unknown): Promise<T>;
  async delete<T>(path: string, body?: unknown): Promise<T>;
  async postFormData<T>(path: string, formData: FormData): Promise<T>;
}
```

### Responsibilities

| Concern | Approach |
|---------|----------|
| **Auth** | Attaches `x-sb-api-key` header to every request |
| **HTTP** | Uses native `fetch` (Node 18+, no extra deps) |
| **Query params** | `get()` accepts a params object, strips `undefined` values, encodes as query string |
| **Error handling** | Throws typed errors with status code + SafeBase error message. Tools catch and return `{ isError: true }` |
| **JSON parsing** | Automatically parses JSON responses |
| **Form data** | `postFormData()` for questionnaire upload (multipart/form-data) |

---

## Tool Inventory (31 tools)

### Accounts (6 tools)

| Tool Name | Method | Path | Description |
|-----------|--------|------|-------------|
| `safebase_get_accounts` | GET | `/accounts` | List/search accounts with filters and pagination |
| `safebase_create_account` | POST | `/accounts` | Create a new account |
| `safebase_get_account_by_id` | GET | `/accounts/{id}` | Get a single account |
| `safebase_delete_account` | DELETE | `/accounts/{id}` | Delete an account |
| `safebase_edit_account` | PATCH | `/accounts/{id}` | Update account fields |
| `safebase_get_account_page_url` | GET | `/accounts/{id}/url` | Get Trust Center sharing URL |

### Account Members (4 tools)

| Tool Name | Method | Path | Description |
|-----------|--------|------|-------------|
| `safebase_search_account_members` | GET | `/accounts/members` | Search members by email or SFDC ID |
| `safebase_add_account_members` | POST | `/accounts/{id}/members` | Add member(s) with optional invite |
| `safebase_delete_account_members` | DELETE | `/accounts/{id}/members` | Remove member(s) by email |
| `safebase_notify_account_members` | POST | `/accounts/{id}/members/notify` | Send notification to member(s) |

### Knowledge Base (3 tools)

| Tool Name | Method | Path | Description |
|-----------|--------|------|-------------|
| `safebase_search_knowledge_base` | GET | `/kb/search` | Search KB with text query and product filters |
| `safebase_create_kb_entry` | POST | `/kb/entries` | Create a KB entry (question/answer) |
| `safebase_update_kb_entry` | PATCH | `/kb/entries/{id}/` | Update a KB entry |

### Requests (3 tools)

| Tool Name | Method | Path | Description |
|-----------|--------|------|-------------|
| `safebase_get_access_requests` | GET | `/requests` | List access requests (pending/approved/declined) |
| `safebase_approve_access_request` | POST | `/requests/{id}/approve` | Approve under existing or new account |
| `safebase_decline_access_request` | POST | `/requests/{id}/decline` | Decline with optional message |

### Organization (4 tools)

| Tool Name | Method | Path | Description |
|-----------|--------|------|-------------|
| `safebase_get_organization` | GET | `/organizations` | Get org name, domain, custom domain |
| `safebase_get_organization_nda_settings` | GET | `/organizations/nda` | Get NDA provider configuration |
| `safebase_get_organization_settings` | GET | `/organizations/settings` | Get NDA, permission profiles, expiration settings |
| `safebase_get_organization_member_me` | GET | `/organizations/members/me` | Get current authenticated member |

### Portals (1 tool)

| Tool Name | Method | Path | Description |
|-----------|--------|------|-------------|
| `safebase_get_portal_products` | GET | `/portals/default/products` | List all portal products with cards and data |

### Questionnaires (2 tools)

| Tool Name | Method | Path | Description |
|-----------|--------|------|-------------|
| `safebase_upload_questionnaire` | POST | `/questionnaires/` | Upload questionnaire file (xlsx/pdf/docx/csv/json/txt) |
| `safebase_get_completed_questionnaire` | GET | `/questionnaires/{id}/` | Get signed download URL (60min expiry) |

### Trust Center Updates (9 tools)

| Tool Name | Method | Path | Description |
|-----------|--------|------|-------------|
| `safebase_list_topics` | GET | `/tcu/topics/` | List all TC update topics |
| `safebase_create_topic` | POST | `/tcu/topics/` | Create topic (subject, category, hidden) |
| `safebase_get_topic_by_id` | GET | `/tcu/topics/{id}` | Get topic with its updates |
| `safebase_update_topic` | PATCH | `/tcu/topics/{id}` | Edit topic fields |
| `safebase_delete_topic` | DELETE | `/tcu/topics/{id}` | Delete a topic |
| `safebase_create_update` | POST | `/tcu/topics/{id}/updates` | Create update with channels (statusPage, email) |
| `safebase_get_update_by_id` | GET | `/tcu/topics/{tid}/updates/{uid}` | Get a single update |
| `safebase_edit_update` | PATCH | `/tcu/topics/{tid}/updates/{uid}` | Edit update message |
| `safebase_delete_update` | DELETE | `/tcu/topics/{tid}/updates/{uid}` | Delete an update |

### Products (1 tool)

| Tool Name | Method | Path | Description |
|-----------|--------|------|-------------|
| `safebase_get_products` | GET | `/products` | List all organization products |

---

## Error Handling

All tools follow the same pattern:

```typescript
async execute(client, raw) {
  try {
    const input = inputSchema.parse(raw);
    const data = await client.get("/path", input);
    return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
  } catch (error) {
    return {
      content: [{ type: "text", text: `Error: ${error instanceof Error ? error.message : String(error)}` }],
      isError: true,
    };
  }
}
```

The client throws `SafeBaseApiError` with:
- `statusCode`: HTTP status
- `error`: SafeBase error code (e.g. `"forbidden"`)
- `message`: Human-readable message

---

## Authentication

| Item | Value |
|------|-------|
| Env var | `SAFEBASE_API_KEY` |
| Header | `x-sb-api-key` |
| Validation | Server refuses to start if env var is missing |

---

## Dependencies

```json
{
  "dependencies": {
    "@modelcontextprotocol/sdk": "^1.12.0",
    "zod": "^3.24.0"
  },
  "devDependencies": {
    "typescript": "^5.7.0",
    "@types/node": "^22.0.0"
  }
}
```

Minimal dependency footprint: official MCP SDK + Zod (which the SDK already depends on). Native `fetch` for HTTP (Node 18+).

---

## Build & Run

```bash
# Install
npm install

# Build
npm run build        # tsc → dist/

# Run
SAFEBASE_API_KEY=sb_xxx npx safebase-mcp

# Or via Claude Desktop config
{
  "mcpServers": {
    "safebase": {
      "command": "node",
      "args": ["path/to/dist/index.js"],
      "env": {
        "SAFEBASE_API_KEY": "sb_xxx"
      }
    }
  }
}
```

---

## Server Instructions (LLM guidance)

The server will include an `instructions` field to help the LLM pick the right tool:

```
SafeBase MCP Server — manages Trust Center accounts, members, knowledge base,
access requests, questionnaires, and trust center updates.

- To find accounts: use safebase_get_accounts with filters
- To manage members: first get the account ID, then use member tools
- To search Q&A: use safebase_search_knowledge_base
- To handle access requests: list with safebase_get_access_requests, then approve/decline
- To publish trust center updates: create a topic first, then add updates to it
- Questionnaire upload requires a file path — the tool reads the file and uploads it
```

---

## What's NOT in Scope (v1)

- OAuth / token refresh (SafeBase uses static API keys)
- HTTP/SSE transport (stdio only for v1; easy to add)
- MCP Resources or Prompts (tools only for v1)
- Rate limiting / retry logic (defer to SafeBase's own rate limits)
- Caching
