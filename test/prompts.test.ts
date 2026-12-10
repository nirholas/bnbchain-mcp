/**
 * Every prompt the server lists must be retrievable with exactly the
 * arguments it declares. A prompt whose argument schema is not a valid zod
 * schema is listed but fails prompts/get.
 */
import { fileURLToPath } from "node:url"
import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { Client } from "@modelcontextprotocol/sdk/client/index.js"
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js"

const entry = fileURLToPath(new URL("../build/index.js", import.meta.url))
const client = new Client({ name: "prompts-test", version: "1.0.0" })

beforeAll(async () => {
  await client.connect(new StdioClientTransport({ command: process.execPath, args: [entry], stderr: "ignore" }))
}, 60_000)

afterAll(async () => {
  await client.close()
})

describe("prompts", () => {
  it("returns a message for every listed prompt when its declared arguments are supplied", async () => {
    const { prompts } = await client.listPrompts()
    expect(prompts.length).toBeGreaterThan(0)
    const failures: string[] = []
    for (const prompt of prompts) {
      const args = Object.fromEntries((prompt.arguments ?? []).filter((a) => a.required).map((a) => [a.name, "bsc"]))
      try {
        const res = await client.getPrompt({ name: prompt.name, arguments: args })
        if (res.messages.length === 0) failures.push(`${prompt.name}: no messages`)
      } catch (error) {
        failures.push(`${prompt.name}: ${(error as Error).message}`)
      }
    }
    expect(failures).toEqual([])
  }, 60_000)
})
