---
title: Set up BNB Chain MCP in Claude Desktop, Claude Code, Cursor and VS Code
description: Copy-paste MCP configuration for Claude Desktop, Claude Code, Cursor and VS Code that starts @nirholas/bnbchain-mcp with npx, with the config file locations and how to pass a wallet key.
---

# Client setup

Every client starts the server with `npx -y @nirholas/bnbchain-mcp@latest` over stdio. Node.js 22.20+ or 24.5+ must be installed.

## Claude Desktop

Edit `claude_desktop_config.json` (macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`, Windows: `%APPDATA%\Claude\claude_desktop_config.json`) and restart the app:

```json
{
  "mcpServers": {
    "bnbchain-mcp": {
      "command": "npx",
      "args": ["-y", "@nirholas/bnbchain-mcp@latest"]
    }
  }
}
```

## Claude Code

```bash
claude mcp add bnbchain-mcp -- npx -y @nirholas/bnbchain-mcp@latest
```

The repository also ships a Claude Code plugin in `plugins/bnbchain-mcp` with a skill that tells Claude to confirm the recipient, amount and network before it signs anything.

## Cursor

Add the `mcpServers` block shown above for Claude Desktop to `~/.cursor/mcp.json` (all projects) or `.cursor/mcp.json` (one project).

## VS Code

VS Code reads `.vscode/mcp.json` and uses the key `servers`:

```json
{
  "servers": {
    "bnbchain-mcp": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@nirholas/bnbchain-mcp@latest"]
    }
  }
}
```

## Passing a wallet key

Only add a key if you want the signing tools. Put it in the client's `env` block (or export it in the shell that launches the client):

```json
"env": { "PRIVATE_KEY": "0x..." }
```

Use a dedicated wallet with a small balance, and never commit a config file that contains a key. See [configuration and security](../reference/configuration.md).

## Check that it works

Ask the assistant to call `get_supported_networks`. A list of network names means the server is connected. If the client shows no server, validate the JSON, restart the client fully and read its MCP log.
