# SafeBase MCP Server

Manage your [SafeBase by Drata](https://docs.safebase.io/) Trust Center programmatically from Claude — accounts, members, access requests, knowledge base, questionnaires, and trust center updates.

[SafeBase API Docs](https://docs.safebase.io/) | [Get an API Key](https://app.safebase.io/orgsettings#api-keys)

---

## Use Cases

- **Account management** — Create, update, search, and delete Trust Center accounts and members
- **Access request triage** — List pending requests and approve or decline them conversationally
- **Knowledge base Q&A** — Search, create, and update KB entries from your editor
- **Trust center updates** — Publish incident and compliance updates to your Trust Center
- **Questionnaire automation** — Upload questionnaires and retrieve completed results
- **Org configuration** — Inspect NDA settings, permission profiles, and products

---

## Quickstart

> [!NOTE]
> You need a **SafeBase API key**. Generate one from **Settings > API Keys** at [app.safebase.io/orgsettings#api-keys](https://app.safebase.io/orgsettings#api-keys).

### Option 1: npx (recommended, no install)

<details open>
<summary><strong>Claude Desktop</strong></summary>

Add to `~/Library/Application Support/Claude/claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "safebase": {
      "command": "npx",
      "args": ["safebase-mcp"],
      "env": {
        "SAFEBASE_API_KEY": "your-api-key-here"
      }
    }
  }
}
```

</details>

<details>
<summary><strong>Claude Code</strong></summary>

```bash
claude mcp add safebase -e SAFEBASE_API_KEY=your-api-key-here -- npx safebase-mcp
```

</details>

<details>
<summary><strong>Cursor</strong></summary>

Add to `~/.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "safebase": {
      "command": "npx",
      "args": ["safebase-mcp"],
      "env": {
        "SAFEBASE_API_KEY": "your-api-key-here"
      }
    }
  }
}
```

</details>

<details>
<summary><strong>VS Code</strong></summary>

Add to your VS Code settings (`.vscode/mcp.json`):

```json
{
  "mcpServers": {
    "safebase": {
      "command": "npx",
      "args": ["safebase-mcp"],
      "env": {
        "SAFEBASE_API_KEY": "your-api-key-here"
      }
    }
  }
}
```

</details>

<details>
<summary><strong>Windsurf</strong></summary>

Add to `~/.codeium/windsurf/mcp_config.json`:

```json
{
  "mcpServers": {
    "safebase": {
      "command": "npx",
      "args": ["safebase-mcp"],
      "env": {
        "SAFEBASE_API_KEY": "your-api-key-here"
      }
    }
  }
}
```

</details>

### Option 2: From source

```bash
git clone <repo-url> && cd drata-mcp
npm install
npm run build
```

Then use `node /absolute/path/to/drata-mcp/dist/index.js` in place of `npx safebase-mcp` in any of the config snippets above.

---

## Available Tools (33)

<details open>
<summary><strong>Accounts</strong> (6 tools)</summary>

| Tool | Description |
|------|-------------|
| `safebase_get_accounts` | List/search accounts with filters (name, domain, member, status) and pagination |
| `safebase_create_account` | Create a new account with domains, NDA provider, and permission profiles |
| `safebase_get_account_by_id` | Get full details for a single account |
| `safebase_delete_account` | Permanently delete an account |
| `safebase_edit_account` | Update account fields (name, description, NDA, expiration) |
| `safebase_get_account_page_url` | Get the private Trust Center sharing URL for an account |

</details>

<details>
<summary><strong>Account Members</strong> (4 tools)</summary>

| Tool | Description |
|------|-------------|
| `safebase_search_account_members` | Search members across accounts by email or Salesforce ID |
| `safebase_add_account_members` | Add one or more members with optional invitation email |
| `safebase_delete_account_members` | Remove members by email address |
| `safebase_notify_account_members` | Send notification to members with optional custom message |

</details>

<details>
<summary><strong>Knowledge Base</strong> (3 tools)</summary>

| Tool | Description |
|------|-------------|
| `safebase_search_knowledge_base` | Search KB entries by text query with product and pagination filters |
| `safebase_create_kb_entry` | Create a Q&A entry with access level (public/private/internal) |
| `safebase_update_kb_entry` | Update question, answer, comment, or access level |

</details>

<details>
<summary><strong>Access Requests</strong> (3 tools)</summary>

| Tool | Description |
|------|-------------|
| `safebase_get_access_requests` | List access requests filtered by status (pending/approved/declined) |
| `safebase_approve_access_request` | Approve a request under an existing or newly created account |
| `safebase_decline_access_request` | Decline a request with optional notification message |

</details>

<details>
<summary><strong>Organization</strong> (4 tools)</summary>

| Tool | Description |
|------|-------------|
| `safebase_get_organization` | Get org name, primary domain, and custom Trust Center domain |
| `safebase_get_organization_nda_settings` | Get NDA provider configuration and defaults |
| `safebase_get_organization_settings` | Get NDA, permission profiles, and access expiration settings |
| `safebase_get_organization_member_me` | Get the current authenticated member's profile |

</details>

<details>
<summary><strong>Portals & Products</strong> (2 tools)</summary>

| Tool | Description |
|------|-------------|
| `safebase_get_portal_products` | List all products in the default portal with cards and compliance data |
| `safebase_get_products` | List all organization products with visibility and card details |

</details>

<details>
<summary><strong>Questionnaires</strong> (2 tools)</summary>

| Tool | Description |
|------|-------------|
| `safebase_upload_questionnaire` | Upload a questionnaire file (xlsx/pdf/docx/csv/json/txt) for automated processing |
| `safebase_get_completed_questionnaire` | Get a signed download URL for a completed questionnaire (60-min expiry) |

</details>

<details>
<summary><strong>Trust Center Updates</strong> (9 tools)</summary>

| Tool | Description |
|------|-------------|
| `safebase_list_topics` | List all Trust Center Update topics with their updates |
| `safebase_create_topic` | Create a topic (compliance, vulnerabilities, incidents, subprocessors, general) |
| `safebase_get_topic_by_id` | Get a topic and all its updates |
| `safebase_update_topic` | Edit topic subject, category, or visibility |
| `safebase_delete_topic` | Permanently delete a topic and its updates |
| `safebase_create_update` | Publish an update via status page and/or email channels |
| `safebase_get_update_by_id` | Get a single update |
| `safebase_edit_update` | Edit an update's message |
| `safebase_delete_update` | Permanently delete an update |

</details>

---

## Examples

**Triage pending access requests:**
> "Show me all pending access requests and approve any from @acme.com under the existing Acme account"

**Search the knowledge base:**
> "Search the SafeBase knowledge base for entries about SOC 2 and update any that mention the old audit date"

**Publish a trust center update:**
> "Create a new incident topic called 'Vendor Security Advisory' and publish an update to the status page saying we're investigating"

**Manage account members:**
> "Add jane@example.com and bob@example.com to the Acme account and send them an invitation with a custom welcome message"

---

## Configuration

| Environment Variable | Required | Description |
|---------------------|----------|-------------|
| `SAFEBASE_API_KEY` | Yes | Your SafeBase API key ([generate one here](https://app.safebase.io/orgsettings#api-keys)) |

The API key is sent as the `x-sb-api-key` header on all requests to `https://app.safebase.io/api/ext/v1/rest`.

> [!WARNING]
> Keep your API key secure. Do not commit it to version control. Use environment variables or your client's built-in secret management.

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| `SAFEBASE_API_KEY environment variable is required` | Set the env var in your MCP client config or shell |
| `403 Forbidden` | API key is invalid or missing required scopes (e.g. `accounts:view`, `accounts:edit`) |
| `404 Not Found` | The resource ID doesn't exist or the API key doesn't have access |
| Tools not appearing in client | Restart your MCP client after updating config. Check the config file path is correct. |
| `npx` command not found | Ensure Node.js 18+ is installed: `node --version` |

---

## Development

```bash
npm install        # Install dependencies
npm run build      # Compile TypeScript to dist/
npm start          # Run the server (requires SAFEBASE_API_KEY)
```

### Project Structure

```
src/
├── index.ts          # Server entry point — creates server, registers tools, starts stdio
├── client.ts         # SafeBase HTTP client (native fetch, auth, error handling)
├── types.ts          # ToolDefinition interface and result helpers
├── errors.ts         # SafeBaseApiError class
└── tools/
    ├── index.ts      # Tool registry — imports and exports all tools as an array
    ├── get-accounts.ts
    ├── create-account.ts
    └── ...           # One file per tool (33 total)
```

Each tool is a single file exporting a `ToolDefinition` with a Zod input schema and an `execute` function. Adding a new tool means creating one file and adding one import to `tools/index.ts`.

---

## API Reference

See [`safebase-api-spec.yaml`](./safebase-api-spec.yaml) for the complete OpenAPI 3.0 specification covering all SafeBase API endpoints.

---

## License

MIT
