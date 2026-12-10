/**
 * The published entry point (build/index.js) must honour the transports the
 * README documents and report the package version, not a hardcoded one.
 */
import { execFileSync, spawn, type ChildProcess } from "node:child_process"
import { readFileSync } from "node:fs"
import { createServer } from "node:net"
import { fileURLToPath } from "node:url"
import { afterEach, beforeAll, describe, expect, it } from "vitest"
import { Client } from "@modelcontextprotocol/sdk/client/index.js"
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js"

const root = fileURLToPath(new URL("..", import.meta.url))
const entry = fileURLToPath(new URL("../build/index.js", import.meta.url))
const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")) as { version: string }

function freePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const srv = createServer()
    srv.once("error", reject)
    srv.listen(0, () => {
      const { port } = srv.address() as { port: number }
      srv.close(() => resolve(port))
    })
  })
}

async function waitForHealth(url: string, child: ChildProcess): Promise<Response> {
  const deadline = Date.now() + 30_000
  while (Date.now() < deadline) {
    if (child.exitCode !== null) throw new Error(`server exited with code ${child.exitCode}`)
    try {
      return await fetch(url)
    } catch {
      await new Promise((r) => setTimeout(r, 250))
    }
  }
  throw new Error(`no response from ${url} within 30s`)
}

let child: ChildProcess | undefined

beforeAll(() => {
  execFileSync("npm", ["run", "build"], { cwd: root, stdio: "ignore" })
}, 180_000)

afterEach(() => {
  child?.kill()
  child = undefined
})

describe("bnbchain-mcp entry point", () => {
  it("serves Streamable HTTP on /mcp when started with --http", async () => {
    const port = await freePort()
    child = spawn(process.execPath, [entry, "--http"], {
      env: { ...process.env, PORT: String(port) },
      stdio: ["pipe", "ignore", "ignore"],
    })
    const health = await waitForHealth(`http://127.0.0.1:${port}/health`, child)
    expect(health.status).toBe(200)
    const info = await (await fetch(`http://127.0.0.1:${port}/`)).json()
    expect(info.transport).toBe("streamable-http")
    expect(info.version).toBe(pkg.version)
  }, 60_000)

  it("reports the package.json version in serverInfo over stdio", async () => {
    const client = new Client({ name: "entrypoint-test", version: "1.0.0" })
    await client.connect(new StdioClientTransport({ command: process.execPath, args: [entry], stderr: "ignore" }))
    expect(client.getServerVersion()?.version).toBe(pkg.version)
    await client.close()
  }, 60_000)
})
