/**
 * @author nich
 * @website x.com/nichxbt
 * @github github.com/nirholas
 * @license Apache-2.0
 */
import "dotenv/config"

import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js"

import Logger from "@/utils/logger.js"
import { startServer } from "./base.js"

// Start the server
export const startStdioServer = async () => {
  try {
    const server = startServer()
    const transport = new StdioServerTransport()
    Logger.info("BNB Chain MCP running on stdio mode")

    transport.onmessage = (message) => {
      Logger.debug("Received message:", message)
    }
    transport.onclose = () => {
      Logger.info("Stdio server closed")
    }
    transport.onerror = (error) => {
      Logger.error("Stdio server error:", error)
    }

    await server.connect(transport)
    return server
  } catch (error) {
    Logger.error("Error starting BNB Chain MCP Stdio server:", error)
  }
}
