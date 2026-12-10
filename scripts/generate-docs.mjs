#!/usr/bin/env node
/**
 * Regenerates every document that lists the server's tools and prompts from the
 * built server itself, so the docs cannot drift from what `tools/list` returns.
 *
 *   npm run build && node scripts/generate-docs.mjs
 *
 * Writes docs/content/mcp-server/tools.md, docs/content/mcp-server/prompts.md and
 * llms-full.txt. Counts are printed so they can be compared with README.md.
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { Client } from "@modelcontextprotocol/sdk/client/index.js"
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"))
const SITE = "https://bnbchain-mcp.modelcontextprotocol.name"

const MODULE_LABELS = {
  blocks: "Blocks",
  contracts: "Contracts",
  network: "Network",
  tokens: "Tokens",
  transactions: "Transactions",
  wallet: "Wallet",
  nft: "NFT",
  swap: "Swap and DEX",
  bridge: "Bridge",
  gas: "Gas",
  multicall: "Multicall",
  events: "Events and logs",
  security: "Security",
  staking: "Staking",
  signatures: "Signatures",
  lending: "Lending",
  "price-feeds": "Price feeds",
  portfolio: "Portfolio",
  domains: "Domains (ENS and SPACE ID)",
  governance: "Governance",
  gnfd: "BNB Greenfield storage"
}

function moduleOf(toolName) {
  const dirs = []
  const evm = join(root, "src/evm/modules")
  for (const m of readdirSync(evm)) dirs.push([m, join(evm, m)])
  dirs.push(["gnfd", join(root, "src/gnfd/tools")])
  for (const [mod, dir] of dirs) {
    for (const f of readdirSync(dir)) {
      if (!f.endsWith(".ts")) continue
      const src = readFileSync(join(dir, f), "utf8")
      if (new RegExp(`\\.tool\\(\\s*["'\`]${toolName}["'\`]`).test(src)) return mod
    }
  }
  throw new Error(`no source module registers ${toolName}`)
}

function oneLine(text = "") {
  const line = text.replace(/\s+/g, " ").trim()
  return !line || /[.!?]$/.test(line) ? line : `${line}.`
}

function escapeCell(text) {
  return text.replace(/\|/g, "\\|").replace(/\n/g, " ")
}

function typeOf(schema = {}) {
  if (schema.enum) return schema.enum.map((v) => `\`${v}\``).join(" or ")
  if (schema.anyOf) return schema.anyOf.map(typeOf).join(" or ")
  if (schema.type === "array") return `${typeOf(schema.items)}[]`
  return schema.type ?? "any"
}

function paramTable(tool) {
  const props = tool.inputSchema?.properties ?? {}
  const required = new Set(tool.inputSchema?.required ?? [])
  const rows = Object.entries(props).map(([name, s]) => {
    const def = s.default !== undefined ? ` Default: \`${JSON.stringify(s.default)}\`.` : ""
    return `| \`${name}\` | ${escapeCell(typeOf(s))} | ${required.has(name) ? "yes" : "no"} | ${escapeCell((s.description ?? "").trim())}${def} |`
  })
  if (!rows.length) return "No parameters.\n"
  return ["| Parameter | Type | Required | Description |", "|---|---|---|---|", ...rows, ""].join("\n")
}

const transport = new StdioClientTransport({
  command: process.execPath,
  args: [join(root, "build/index.js")],
  stderr: "ignore"
})
const client = new Client({ name: "generate-docs", version: pkg.version })
await client.connect(transport)
const tools = (await client.listTools()).tools
const prompts = (await client.listPrompts()).prompts
await client.close()

const groups = new Map()
for (const t of tools) {
  const mod = moduleOf(t.name)
  if (!groups.has(mod)) groups.set(mod, [])
  groups.get(mod).push(t)
}

let md = `---
title: Tools reference
description: All ${tools.length} tools the BNB Chain MCP server registers, grouped by module, with every parameter, type and default. Generated from the server's tools/list response.
---

# Tools reference

The server registers **${tools.length} tools** in ${groups.size} modules. This page is generated from the \`tools/list\` response of version ${pkg.version} by \`scripts/generate-docs.mjs\`.

Every EVM tool takes a \`network\` argument (default \`bsc\`). Tools that sign a transaction take a \`privateKey\` argument that defaults to the \`PRIVATE_KEY\` environment variable. Every other tool is read-only.

| Module | Tools |
|---|---|
${[...groups].map(([m, ts]) => `| [${MODULE_LABELS[m]}](#${MODULE_LABELS[m].toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/ +/g, "-")}) | ${ts.length} |`).join("\n")}

`
for (const [m, ts] of groups) {
  md += `## ${MODULE_LABELS[m]}\n\n`
  for (const t of ts) {
    md += `### \`${t.name}\`\n\n${oneLine(t.description)}\n\n${paramTable(t)}\n`
  }
}
writeFileSync(join(root, "docs/content/mcp-server/tools.md"), md.replace(/\n{3,}/g, "\n\n"))

let pm = `---
title: Prompts reference
description: The ${prompts.length} prompt templates the BNB Chain MCP server registers for token, transaction, wallet, DeFi and Greenfield analysis, with their arguments.
---

# Prompts reference

The server registers **${prompts.length} prompts**. Prompts are templates a client can offer to the user (for example as slash commands); each one tells the model which tools to call. Generated from \`prompts/list\` of version ${pkg.version}.

`
for (const p of prompts) {
  pm += `## \`${p.name}\`\n\n${oneLine(p.description)}\n\n`
  if (p.arguments?.length) {
    pm += "| Argument | Required | Description |\n|---|---|---|\n"
    for (const a of p.arguments) pm += `| \`${a.name}\` | ${a.required ? "yes" : "no"} | ${escapeCell((a.description ?? "").trim())} |\n`
    pm += "\n"
  } else pm += "No arguments.\n\n"
}
writeFileSync(join(root, "docs/content/mcp-server/prompts.md"), pm)

let ll = `# BNB Chain MCP Server: full reference

> Model Context Protocol server for BNB Chain (BSC), opBNB, other EVM networks and BNB Greenfield storage. Package \`${pkg.name}\` version ${pkg.version}, ${tools.length} tools, ${prompts.length} prompts. Generated from the server's own tools/list and prompts/list by scripts/generate-docs.mjs.

Source: https://github.com/nirholas/bnbchain-mcp
Docs: ${SITE}/
Summary file: ${SITE}/llms.txt

## Run it

\`\`\`bash
npx -y ${pkg.name}@latest            # stdio (Claude Desktop, Claude Code, Cursor, VS Code)
npx -y ${pkg.name}@latest --http     # Streamable HTTP on http://localhost:3001/mcp
npx -y ${pkg.name}@latest --sse      # legacy SSE on http://localhost:3001/sse
\`\`\`

Requires Node.js ${pkg.engines.node}. Optional environment variables: \`PRIVATE_KEY\` (wallet key used by signing tools), \`PORT\` (default 3001, HTTP and SSE modes), \`LOG_LEVEL\` (DEBUG, INFO, WARN, ERROR; default INFO). No API key is needed.

## Tools

Every EVM tool takes \`network\` (default \`bsc\`). Signing tools take \`privateKey\`, which defaults to \`PRIVATE_KEY\`.

`
for (const [m, ts] of groups) {
  ll += `### ${MODULE_LABELS[m]} (${ts.length})\n\n`
  for (const t of ts) {
    const props = Object.keys(t.inputSchema?.properties ?? {})
    ll += `- \`${t.name}\`: ${oneLine(t.description)} Parameters: ${props.length ? props.map((p) => "`" + p + "`").join(", ") : "none"}.\n`
  }
  ll += "\n"
}
ll += `## Prompts\n\n`
for (const p of prompts) ll += `- \`${p.name}\`: ${oneLine(p.description)}\n`
writeFileSync(join(root, "llms-full.txt"), ll)

console.log(`tools=${tools.length} modules=${groups.size} prompts=${prompts.length}`)
for (const [m, ts] of groups) console.log(`${m}\t${ts.length}`)
