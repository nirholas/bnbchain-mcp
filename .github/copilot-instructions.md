# bnbchain-mcp

Model Context Protocol server for BNB Chain, opBNB, other EVM networks and BNB Greenfield storage (118 tools). Read [AGENTS.md](AGENTS.md) for the build and test commands, the code layout and the rules for changing tools.

## Terminal management

- Always use background terminals (`isBackground: true`) for every command so a terminal ID is returned.
- Always kill the terminal after the command completes, whether it succeeds or fails. Never leave terminals open.
- Do not reuse foreground shell sessions: stale sessions block future terminal operations in Codespaces.
- In GitHub Codespaces, agent-spawned terminals may be hidden but still work. Do not assume a terminal is broken if you cannot see it.
- If a terminal appears unresponsive, kill it and create a new one rather than retrying in the same terminal.
