/**
 * Logging must never corrupt or flood the MCP transport:
 * - on stdio, stdout carries only JSON-RPC frames, so every log line goes to stderr;
 * - a normal request/response produces no error-level log line;
 * - message tracing is a debug-level detail, enabled through LOG_LEVEL.
 */
import { spawn } from "node:child_process"
import { fileURLToPath } from "node:url"
import { afterEach, describe, expect, it, vi } from "vitest"

import Logger from "../src/utils/logger.ts"

const entry = fileURLToPath(new URL("../build/index.js", import.meta.url))

interface Session {
  stdout: string[]
  stderr: string
}

/** Run one initialize + tools/list + get_supported_networks session over stdio. */
async function runSession(env: Record<string, string>): Promise<Session> {
  const child = spawn(process.execPath, [entry], {
    env: { ...process.env, ...env },
    stdio: ["pipe", "pipe", "pipe"]
  })
  let out = ""
  let err = ""
  child.stdout.on("data", (d) => (out += d))
  child.stderr.on("data", (d) => (err += d))

  const send = (msg: object) => child.stdin.write(JSON.stringify(msg) + "\n")
  const waitFor = async (id: number) => {
    const deadline = Date.now() + 30_000
    while (Date.now() < deadline) {
      if (out.split("\n").some((l) => l.includes(`"id":${id},`) || l.includes(`"id":${id}}`))) return
      await new Promise((r) => setTimeout(r, 50))
    }
    throw new Error(`no response for request ${id}`)
  }

  send({
    jsonrpc: "2.0",
    id: 1,
    method: "initialize",
    params: { protocolVersion: "2025-03-26", capabilities: {}, clientInfo: { name: "logging-test", version: "1.0.0" } }
  })
  await waitFor(1)
  send({ jsonrpc: "2.0", method: "notifications/initialized" })
  send({ jsonrpc: "2.0", id: 2, method: "tools/list" })
  await waitFor(2)
  send({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "get_supported_networks", arguments: {} } })
  await waitFor(3)

  child.stdin.end()
  await new Promise((r) => child.once("close", r))
  return { stdout: out.split("\n").filter(Boolean), stderr: err }
}

describe("stdio server logging", () => {
  it("writes only JSON-RPC frames to stdout", async () => {
    const { stdout } = await runSession({})
    expect(stdout.length).toBeGreaterThanOrEqual(3)
    for (const line of stdout) {
      const frame = JSON.parse(line) as { jsonrpc?: string }
      expect(frame.jsonrpc).toBe("2.0")
    }
  }, 60_000)

  it("logs no error-level line for a normal request and response", async () => {
    const { stderr } = await runSession({})
    expect(stderr).not.toMatch(/\bERROR:/)
  }, 60_000)

  it("traces received messages only at debug level", async () => {
    const quiet = await runSession({ LOG_LEVEL: "INFO" })
    expect(quiet.stderr).not.toContain("Received message")
    const verbose = await runSession({ LOG_LEVEL: "DEBUG" })
    expect(verbose.stderr).toMatch(/DEBUG: Received message/)
    expect(verbose.stderr).not.toMatch(/\bERROR:/)
  }, 120_000)
})

describe("Logger", () => {
  afterEach(() => {
    vi.restoreAllMocks()
    Logger.setLogLevel("INFO")
  })

  it("sends every level to stderr and nothing to stdout", () => {
    Logger.setLogLevel("DEBUG")
    const out = vi.spyOn(process.stdout, "write").mockImplementation(() => true)
    const err = vi.spyOn(process.stderr, "write").mockImplementation(() => true)
    Logger.debug("d")
    Logger.info("i")
    Logger.warn("w")
    Logger.error("e")
    expect(out).not.toHaveBeenCalled()
    expect(err).toHaveBeenCalledTimes(4)
  })

  it("does not emit ANSI colour codes when stderr is not a terminal", () => {
    const err = vi.spyOn(process.stderr, "write").mockImplementation(() => true)
    Logger.info("meta", { a: 1 })
    expect(String(err.mock.calls[0][0])).not.toContain("\u001b[")
  })
})
