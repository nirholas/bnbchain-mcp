# Examples

`call-tool.mjs` is a complete MCP client in 30 lines. It starts the built server over stdio, lists the tools and calls `get_supported_networks` and `get_native_balance` against BNB Smart Chain.

```bash
npm ci
npm run build
node examples/call-tool.mjs 0xYourAddress
```

The balance call uses the public BSC RPC endpoint and needs no API key or wallet. The full list of tools and their parameters is in the [tools reference](https://bnbchain-mcp.modelcontextprotocol.name/mcp-server/tools/).
