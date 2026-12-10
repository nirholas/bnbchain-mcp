---
title: AI tools for BSC, opBNB and Greenfield
description: BNB Chain MCP is a Model Context Protocol server with 118 tools that lets Claude, ChatGPT and Cursor read BNB Smart Chain, opBNB and EVM networks, check token security, quote swaps and use BNB Greenfield storage.
---

# BNB Chain MCP Server

BNB Chain MCP is a Model Context Protocol (MCP) server that gives AI assistants such as Claude, ChatGPT and Cursor 118 tools for BNB Smart Chain (BSC), opBNB and other EVM networks: blocks, tokens, swaps, bridges, staking, lending, governance, token security checks and BNB Greenfield decentralized storage. It runs over stdio, Streamable HTTP or SSE.

```bash
npx -y @nirholas/bnbchain-mcp@latest
```

It needs Node.js 22.20+ or 24.5+. No API key is required: the tools read chains through public RPC endpoints. A wallet private key is only needed for tools that sign transactions.

## Connect it to your client

Every MCP client launches the same command. For Claude Desktop, add this to `claude_desktop_config.json` and restart:

```json
{
  "mcpServers": {
    "bnbchain-mcp": {
      "command": "npx",
      "args": ["-y", "@nirholas/bnbchain-mcp@latest"]
    }
  }
}
```

For Claude Code run `claude mcp add bnbchain-mcp -- npx -y @nirholas/bnbchain-mcp@latest`. Cursor and VS Code have their own file and key names, see [client setup](integrations/clients.md).

## What it can do

| Module | Tools | Examples |
|--------|-------|----------|
| Chain data | 9 | `get_latest_block`, `get_block_by_number`, `get_transaction`, `get_chain_info`, `read_contract` |
| Tokens and NFTs | 8 | `get_erc20_token_info`, `get_native_balance`, `get_nft_info` |
| Wallet and signatures | 11 | `transfer_native_token`, `sign_typed_data`, `create_permit_signature` |
| DeFi | 28 | `get_swap_quote`, `get_bridge_quote`, `get_staking_apr`, `get_lending_rates`, `get_chainlink_price` |
| Security | 6 | `analyze_token_security`, `check_approval_risks`, `simulate_transaction` |
| Gas, events, multicall | 20 | `get_eip1559_fees`, `get_contract_logs`, `get_multi_token_balances` |
| Portfolio, ENS, governance | 18 | `get_multichain_portfolio`, `resolve_ens_name`, `get_voting_power` |
| BNB Greenfield storage | 18 | `gnfd_create_bucket`, `gnfd_create_file`, `gnfd_list_objects` |

The [tools reference](mcp-server/tools.md) lists every tool with its parameters, and the [prompts reference](mcp-server/prompts.md) lists the 34 prompt templates. Supported chains are on the [networks page](mcp-server/networks.md).

## Read-only by default

Without `PRIVATE_KEY` the server only reads chain state. Tools that move funds or change state (`write_contract`, `transfer_*`, `execute_swap`, `execute_bridge`, `stake_tokens`, `cast_vote`, `create_erc20_token`, `gnfd_create_*`) sign with `PRIVATE_KEY` or a `privateKey` argument. See [configuration and security](reference/configuration.md).

## FAQ

### What is BNB Chain MCP?

An MCP server, published on npm as `@nirholas/bnbchain-mcp`, that gives AI clients 118 tools for BNB Chain, opBNB and other EVM networks, 18 of them for BNB Greenfield storage.

### Does it need an API key or a private key?

No API key. A private key is only needed for tools that sign or send, and without one every other tool is read-only.

### What does it cost?

The package has no usage fee and the tools use public RPC endpoints. The only costs are gas and fees for transactions you choose to sign. The code is all rights reserved; see the [LICENSE](https://github.com/nirholas/bnbchain-mcp/blob/main/LICENSE).

### Which networks are supported?

BNB Smart Chain, opBNB, Ethereum, Optimism, Arbitrum One, Base, Polygon and IoTeX with their testnets, plus BNB Greenfield. See [networks](mcp-server/networks.md).

### How do I use it with ChatGPT?

Start it with `--http` and expose the `/mcp` URL over HTTPS, then add it as a connector in ChatGPT Developer Mode. See [HTTP, SSE and ChatGPT](integrations/http-server.md).

### Is it affiliated with BNB Chain or Binance?

No. It is an independent project by [nirholas](https://github.com/nirholas).

Source code and issues: [github.com/nirholas/bnbchain-mcp](https://github.com/nirholas/bnbchain-mcp).
