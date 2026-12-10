# AGENTS.md

Guide for coding agents (Codex, Claude Code, Cursor, Copilot, Gemini) working in this repository.

## What this repo is

`@nirholas/bnbchain-mcp` is a Model Context Protocol server for BNB Chain (BSC), opBNB, other EVM networks and BNB Greenfield storage. It registers 118 tools and 34 prompts and runs over stdio, Streamable HTTP (`--http`) or SSE (`--sse`). TypeScript, ESM, built with tsup, EVM access through viem, Greenfield through `@bnb-chain/greenfield-js-sdk`. Node.js `^22.20.0 || >=24.5.0`.

## Commands that work

```bash
npm ci                          # install from package-lock.json
npm run build                   # tsup, writes build/index.js and build/lib.js
npm test                        # vitest; builds once in global setup, then runs src and test suites
npm run typecheck               # tsc --noEmit over src
npm run lint                    # eslint 9 flat config (eslint.config.js) over src
npm run dev                     # tsup --watch, restarts the stdio server on each rebuild
npm start                       # stdio server from build/
npm run start:http              # Streamable HTTP on PORT (default 3001), endpoint /mcp, health at /health
npm run start:sse               # SSE on PORT, endpoints /sse and /messages
node scripts/generate-docs.mjs  # after build: rewrites the tools/prompts docs and llms-full.txt from tools/list
```

`npm test` runs `src/bnb.test.ts` and everything under `test/`. The global setup builds `build/` once, then the suites start `build/index.js` as a child process to check the transports, the reported version, logging on stderr and that every prompt can be fetched, and unit-test the event topic filter. `typecheck`, `lint` and `test` all pass; keep them passing.

The server writes logs to stderr only (stdout carries MCP frames on stdio). Verbosity comes from `LOG_LEVEL`; received messages are logged at DEBUG.

## Layout

| Path | Contents |
|------|----------|
| `src/index.ts` | Entry point. Picks the transport from `--http`, `--sse` or stdio. |
| `src/server/` | `base.ts` builds the `McpServer` (registers EVM and Greenfield), plus `stdio.ts`, `http.ts`, `sse.ts`. |
| `src/evm/index.ts` | `registerEVM` registers the 20 EVM modules (blocks, contracts, network, tokens, transactions, wallet, nft, swap, bridge, gas, multicall, events, security, staking, signatures, lending, price-feeds, portfolio, domains, governance). |
| `src/evm/modules/<name>/` | One module: `tools.ts`, `prompts.ts`, `index.ts`. |
| `src/evm/chains.ts` | Supported chains, name aliases and RPC URLs. |
| `src/gnfd/` | Greenfield tools (`tools/account.ts`, `storage.ts`, `payment.ts`) and prompts. |
| `src/utils/version.ts` | `PACKAGE_VERSION`, inlined from `package.json` at build time. |
| `docs/content/` | MkDocs source for https://bnbchain-mcp.modelcontextprotocol.name |
| `server.json`, `glama.json` | MCP Registry and Glama listings. |
| `plugins/bnbchain-mcp/`, `.claude-plugin/` | Claude Code plugin and marketplace manifest. |

Everything under `src/` is reachable from `src/index.ts` or `src/lib.ts`. The earlier unregistered code (`src/modules/`, `src/vendors/`, `src/sperax/`, and the deployment and mev EVM modules) was deleted; it is in git history.

## Adding or changing a tool

1. Add `server.tool("name", "description", { ...zod shape }, handler)` in the module's `tools.ts`. Use `network` (default `bsc`) for EVM tools.
2. Signing tools take an optional `privateKey` that falls back to `process.env.PRIVATE_KEY` in a `.transform()`, never in the schema default, so the key cannot appear in `tools/list`.
3. `npm run build`, then `node scripts/generate-docs.mjs`, then update the tool count in `README.md`, `server.json` and `llms.txt` if it changed. The count must equal what `tools/list` returns.

## Rules

- Never commit a private key, `.env`, or a real wallet address of someone else.
- Tool counts, tool names and environment variables in any doc must come from the code. Environment variables the server reads: `PRIVATE_KEY`, `PORT`, `LOG_LEVEL`.
- Keep `package.json` version, `server.json` version (top level and in `packages[0]`) and the plugin manifest in step.
- The license is all rights reserved (see `LICENSE`). Do not write "MIT" or "open source" in docs or metadata.
- Do not add GitHub Actions workflows. The docs site is deployed by hand (see `docs/content/contributing/docs-deployment.md`).
