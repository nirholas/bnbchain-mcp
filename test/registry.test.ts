/**
 * The tool and prompt counts quoted in the README, llms files, registry
 * manifest and docs must equal what the built server actually registers, and
 * the bridge tools that used to return fabricated quotes and a "prepared"
 * status without sending anything must stay gone.
 */
import { readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { Client } from "@modelcontextprotocol/sdk/client/index.js"
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js"

const entry = fileURLToPath(new URL("../build/index.js", import.meta.url))
const read = (path: string) => readFileSync(fileURLToPath(new URL(`../${path}`, import.meta.url)), "utf8")
const client = new Client({ name: "registry-test", version: "1.0.0" })

let toolNames: string[] = []
let promptNames: string[] = []

beforeAll(async () => {
  await client.connect(new StdioClientTransport({ command: process.execPath, args: [entry], stderr: "ignore" }))
  toolNames = (await client.listTools()).tools.map((t) => t.name)
  promptNames = (await client.listPrompts()).prompts.map((p) => p.name)
}, 60_000)

afterAll(async () => {
  await client.close()
})

describe("registered tools", () => {
  it("has no duplicate tool or prompt names", () => {
    expect(new Set(toolNames).size).toBe(toolNames.length)
    expect(new Set(promptNames).size).toBe(promptNames.length)
  })

  it("does not list the bridge tools that had no bridge behind them", () => {
    const removed = [
      "get_bridge_quote",
      "execute_bridge",
      "get_bridge_status",
      "get_supported_bridges",
      "estimate_bridge_time",
      "get_bridge_fees"
    ]
    expect(toolNames.filter((name) => removed.includes(name))).toEqual([])
    expect(promptNames.filter((name) => name.includes("bridge"))).toEqual([])
  })
})

describe("documented counts", () => {
  const files = ["README.md", "llms.txt", "llms-full.txt", "AGENTS.md", "server.json", "package.json", "docs/mkdocs.yml", "docs/content/index.md", "docs/content/mcp-server/tools.md", "docs/content/mcp-server/prompts.md"]

  it("states the registered tool count wherever it states one", () => {
    const wrong: string[] = []
    for (const file of files) {
      for (const match of read(file).matchAll(/\b(\d+)[ -](?:MCP )?tools?\b/g)) {
        if (Number(match[1]) !== toolNames.length) wrong.push(`${file}: "${match[0]}"`)
      }
    }
    expect(wrong).toEqual([])
  })

  it("states the registered prompt count wherever it states one", () => {
    const wrong: string[] = []
    for (const file of files) {
      for (const match of read(file).matchAll(/\b(\d+) prompts\b/g)) {
        if (Number(match[1]) !== promptNames.length) wrong.push(`${file}: "${match[0]}"`)
      }
    }
    expect(wrong).toEqual([])
  })
})
