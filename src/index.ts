#!/usr/bin/env node
/**
 * @author nich
 * @website x.com/nichxbt
 * @github github.com/nirholas
 * @license Apache-2.0
 */
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp"

import { startHTTPServer } from "./server/http.js"
import { startSSEServer } from "./server/sse.js"
import { startStdioServer } from "./server/stdio.js"
import logger from "./utils/logger.js"

const args = process.argv.slice(2)
const sseMode = args.includes("--sse") || args.includes("-s")
const httpMode = args.includes("--http")

async function main() {
  if (httpMode) {
    // Streamable HTTP keeps one McpServer per session; it closes them itself.
    await startHTTPServer()
    process.on("SIGINT", () => process.exit(0))
    process.on("SIGTERM", () => process.exit(0))
    return
  }

  let server: McpServer | undefined
  if (sseMode) {
    server = await startSSEServer()
  } else {
    server = await startStdioServer()
  }

  if (!server) {
    logger.error("Failed to start server")
    process.exit(1)
  }

  const handleShutdown = async () => {
    await server.close()
    process.exit(0)
  }
  // Handle process termination
  process.on("SIGINT", handleShutdown)
  process.on("SIGTERM", handleShutdown)
}

main()
