# LibraryJS MCP Server

MCP (Model Context Protocol) server for AI coding agents to search the LibraryJS catalog.

## Setup

1. Ensure `DATABASE_URL` is set (same Neon database as the main app — read-only access, no new tables).
2. Add to your MCP client config (opencode, Claude, etc.):

```json
{
  "mcpServers": {
    "libraryjs": {
      "command": "node",
      "args": ["/home/rey/Documents/libraryjs/mcp/server.js"],
      "env": {
        "DATABASE_URL": "postgres://..."
      }
    }
  }
}
```

## Tools

| Tool | Description |
|------|-------------|
| `search_libraries` | Search published libraries by keyword |
| `get_library` | Get full details of a library by slug |
| `list_categories` | List all active categories |
