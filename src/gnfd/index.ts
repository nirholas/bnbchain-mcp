/**
 * @author nich
 * @website x.com/nichxbt
 * @github github.com/nirholas
 * @license Apache-2.0
 */
import "reflect-metadata"

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp"

import { registerGnfdPrompts } from "./prompts.js"
import { registerGnfdTools } from "./tools/index.js"

export const registerGnfd = (server: McpServer) => {
  registerGnfdTools(server)
  registerGnfdPrompts(server)
}
