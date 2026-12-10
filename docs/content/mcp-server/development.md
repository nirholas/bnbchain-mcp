---
title: Develop and test the BNB Chain MCP server
description: Build, test and extend the BNB Chain MCP server from source: npm commands that work, the source layout, how to add a tool, and how the tools reference is regenerated.
---

# Development

```bash
git clone https://github.com/nirholas/bnbchain-mcp
cd bnbchain-mcp
npm ci
npm run build     # tsup, writes build/
npm test          # vitest; builds once, then runs the suites
npm run typecheck # tsc --noEmit
npm run lint      # eslint over src
npm start         # stdio server
```

Node.js 22.20+ or 24.5+ is required. `npm run typecheck`, `npm run lint` and `npm test` all pass on `main`. `npm run dev` rebuilds with `tsup --watch` and restarts the stdio server.

## Layout

- `src/index.ts` picks the transport. `src/server/` holds `base.ts` (builds the `McpServer`), `stdio.ts`, `http.ts` and `sse.ts`.
- `src/evm/modules/<name>/` holds one module each, with `tools.ts`, `prompts.ts` and `index.ts`. `src/evm/index.ts` registers them.
- `src/gnfd/` holds the Greenfield tools.
- `src/evm/chains.ts` holds the supported chains and RPC URLs.

## Add a tool

1. Register it with `server.tool("name", "description", { ...zod shape }, handler)` in the module's `tools.ts`.
2. For a signing tool, take an optional `privateKey` and fall back to `process.env.PRIVATE_KEY` inside a `.transform()`, never in the schema default.
3. Run `npm run build` and then `node scripts/generate-docs.mjs`. It rewrites the tools and prompts reference and `llms-full.txt` from the server's `tools/list`. Update the tool count in `README.md`, `server.json` and `llms.txt` if it changed.

See also [AGENTS.md](https://github.com/nirholas/bnbchain-mcp/blob/main/AGENTS.md).
