/**
 * Starts the built BNB Chain MCP server over stdio, lists its tools and calls two of them.
 *
 *   npm run build
 *   node examples/call-tool.mjs [address]
 */
import { fileURLToPath } from "node:url"
import { Client } from "@modelcontextprotocol/sdk/client/index.js"
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js"

const address = process.argv[2] ?? "0x0000000000000000000000000000000000000000"
const entry = fileURLToPath(new URL("../build/index.js", import.meta.url))

const client = new Client({ name: "bnbchain-mcp-example", version: "1.0.0" })
await client.connect(new StdioClientTransport({ command: process.execPath, args: [entry], stderr: "ignore" }))

const { tools } = await client.listTools()
console.log(`${tools.length} tools registered`)

const networks = await client.callTool({ name: "get_supported_networks", arguments: {} })
console.log(networks.content[0].text)

const balance = await client.callTool({
  name: "get_native_balance",
  arguments: { network: "bsc", address }
})
console.log(balance.content[0].text)

await client.close()
