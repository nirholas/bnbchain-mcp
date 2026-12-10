# BNB Chain MCP Server

BNB Chain MCP is a Model Context Protocol (MCP) server that gives AI assistants such as Claude, ChatGPT and Cursor 118 tools for BNB Smart Chain (BSC), opBNB and other EVM networks: blocks, tokens, swaps, bridges, staking, lending, governance, token security checks and BNB Greenfield decentralized storage. It runs over stdio, Streamable HTTP (`--http`) or SSE (`--sse`).

[![npm](https://img.shields.io/npm/v/@nirholas/bnbchain-mcp?style=flat-square)](https://www.npmjs.com/package/@nirholas/bnbchain-mcp)
[![MCP](https://img.shields.io/badge/MCP-server-purple?style=flat-square)](https://modelcontextprotocol.io)
[![Docs](https://img.shields.io/badge/docs-bnbchain--mcp.modelcontextprotocol.name-blue?style=flat-square)](https://bnbchain-mcp.modelcontextprotocol.name)

```bash
npx -y @nirholas/bnbchain-mcp@latest
```

Requires Node.js 22.20+ or 24.5+. No API key is needed: the tools read chains through public RPC endpoints, and a wallet key is only needed for tools that sign.

Once connected, ask your assistant something like "Is the token at 0x... on BSC safe to buy?" and it will call `get_erc20_token_info`, `analyze_token_security` and `get_dex_liquidity`. The tool call behind a balance question is:

```json
{ "name": "get_native_balance", "arguments": { "network": "bsc", "address": "0x0000000000000000000000000000000000000000" } }
```

[Documentation](https://bnbchain-mcp.modelcontextprotocol.name) | [Quick start](#quick-start) | [Tools](#tools) | [Networks](#supported-networks) | [FAQ](#faq) | [Security](#security)

## Quick start

### Claude Desktop

Add this to `claude_desktop_config.json` (macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`, Windows: `%APPDATA%\Claude\claude_desktop_config.json`), then restart Claude Desktop:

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

### Claude Code

```bash
claude mcp add bnbchain-mcp -- npx -y @nirholas/bnbchain-mcp@latest
```

The repository also ships a Claude Code plugin (`plugins/bnbchain-mcp`, listed in `.claude-plugin/marketplace.json`) with a skill that tells Claude to confirm recipient, amount and network before it signs anything.

### Cursor

Add the same `mcpServers` block as above to `~/.cursor/mcp.json` (global) or `.cursor/mcp.json` (one project).

### VS Code

Add this to `.vscode/mcp.json`. VS Code uses the key `servers`, not `mcpServers`:

```json
{
  "servers": {
    "bnbchain-mcp": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@nirholas/bnbchain-mcp@latest"]
    }
  }
}
```

### ChatGPT Developer Mode and other remote clients

ChatGPT connects from OpenAI's servers, so it needs an HTTPS URL that is reachable from the internet.

1. Start the Streamable HTTP server: `npx -y @nirholas/bnbchain-mcp@latest --http` (listens on `http://localhost:3001/mcp`, health check at `/health`).
2. Put it behind an HTTPS tunnel or host, and add that URL as a connector in ChatGPT Settings.

The HTTP transport has no authentication and answers any origin. If `PRIVATE_KEY` is set, anyone who can reach the port can use that wallet. Run it without a key, or keep the port private.

## Tools

The server registers **118 tools** in 21 modules. This is the exact list `tools/list` returns. Parameters for every tool are in the [tools reference](https://bnbchain-mcp.modelcontextprotocol.name/mcp-server/tools/).

| Module | Tools | Tool names |
|--------|-------|------------|
| Blocks | 3 | `get_block_by_hash`, `get_block_by_number`, `get_latest_block` |
| Contracts | 3 | `is_contract`, `read_contract`, `write_contract` |
| Network | 2 | `get_chain_info`, `get_supported_networks` |
| Tokens | 4 | `get_erc20_token_info`, `get_native_balance`, `get_erc20_balance`, `create_erc20_token` |
| Transactions | 1 | `get_transaction` |
| Wallet | 4 | `get_address_from_private_key`, `transfer_native_token`, `approve_token_spending`, `transfer_erc20` |
| NFT | 4 | `get_nft_info`, `get_erc1155_token_metadata`, `transfer_nft`, `transfer_erc1155` |
| Swap / DEX (1inch, 0x, ParaSwap, PancakeSwap, Uniswap) | 6 | `get_swap_quote`, `execute_swap`, `get_best_route`, `get_dex_liquidity`, `get_price_impact`, `get_supported_dexs` |
| Bridge (LayerZero, Stargate, Wormhole, Across) | 6 | `get_bridge_quote`, `execute_bridge`, `get_bridge_status`, `get_supported_bridges`, `estimate_bridge_time`, `get_bridge_fees` |
| Gas | 7 | `get_gas_price`, `get_gas_prices_all_chains`, `get_eip1559_fees`, `estimate_gas`, `get_standard_gas_limits`, `calculate_tx_cost`, `get_gas_history` |
| Multicall | 6 | `execute_multicall`, `get_multi_token_balances`, `get_multi_token_info`, `get_multi_native_balances`, `encode_call_data`, `batch_check_allowances` |
| Events / Logs | 7 | `get_contract_logs`, `get_erc20_transfers`, `get_approval_events`, `get_logs_by_topic`, `get_event_topics`, `calculate_event_signature`, `get_recent_events` |
| Security | 6 | `analyze_token_security`, `check_approval_risks`, `check_contract_bytecode`, `simulate_transaction`, `check_address_type`, `decode_transaction_data` |
| Staking (Lido, Rocket Pool, PancakeSwap) | 6 | `get_staking_position`, `stake_tokens`, `unstake_tokens`, `claim_staking_rewards`, `get_staking_apr`, `get_staking_protocols` |
| Signatures (EIP-191, EIP-712, permits) | 7 | `sign_message`, `verify_message_signature`, `sign_typed_data`, `verify_typed_data_signature`, `hash_message`, `create_permit_signature`, `recover_signer` |
| Lending (Aave, Compound) | 4 | `get_lending_position`, `get_lending_rates`, `get_lending_protocols`, `calculate_health_factor` |
| Price Feeds (Chainlink, Uniswap pools) | 6 | `get_chainlink_price`, `get_available_price_feeds`, `get_custom_price_feed`, `get_multiple_prices`, `get_uniswap_pool_price`, `check_price_feed_health` |
| Portfolio | 5 | `get_portfolio_overview`, `get_token_balance`, `get_multichain_portfolio`, `get_wallet_activity`, `calculate_portfolio_allocation` |
| Domains (ENS, SPACE ID) | 7 | `resolve_ens_name`, `reverse_resolve_address`, `get_ens_text_records`, `get_ens_avatar`, `check_ens_availability`, `get_ens_name_details`, `batch_resolve_addresses` |
| Governance (Snapshot, on-chain) | 6 | `get_proposal_details`, `cast_vote`, `get_voting_power`, `get_governance_params`, `check_vote_eligibility`, `calculate_proposal_id` |
| BNB Greenfield storage | 18 | `gnfd_get_account_balance`, `gnfd_get_all_sps`, `gnfd_create_bucket`, `gnfd_create_file`, `gnfd_create_folder`, `gnfd_list_buckets`, `gnfd_list_objects`, `gnfd_delete_object`, `gnfd_delete_bucket`, `gnfd_get_bucket_info`, `gnfd_get_bucket_full_info`, `gnfd_get_object_info`, `gnfd_download_object`, `gnfd_get_payment_accounts`, `gnfd_create_payment_account`, `gnfd_deposit_to_payment`, `gnfd_withdraw_from_payment`, `gnfd_get_payment_account_info` |

Write tools (`write_contract`, `transfer_*`, `execute_swap`, `execute_bridge`, `stake_tokens`, `cast_vote`, `create_erc20_token`, `gnfd_create_*` and similar) need `PRIVATE_KEY`; every other tool is read-only.

---

Write tools (`write_contract`, `transfer_*`, `execute_swap`, `execute_bridge`, `stake_tokens`, `cast_vote`, `create_erc20_token`, `gnfd_create_*` and similar) need `PRIVATE_KEY` (or a `privateKey` argument); every other tool is read-only. The Greenfield tools default to the Greenfield testnet. Pass `network: "mainnet"` to use mainnet.

The server also registers 34 prompts (`analyze_token`, `security_audit`, `full_portfolio_analysis` and others), listed in the [prompts reference](https://bnbchain-mcp.modelcontextprotocol.name/mcp-server/prompts/).

## Supported networks

Pass `network` as a name or a chain ID. Run `get_supported_networks` to list them from the server.

| Network | Chain ID | Names accepted |
|---------|----------|----------------|
| BNB Smart Chain | 56 | `bsc`, `binance` |
| opBNB | 204 | `opbnb` |
| Ethereum | 1 | `ethereum`, `mainnet`, `eth` |
| Optimism | 10 | `optimism`, `op` |
| Arbitrum One | 42161 | `arbitrum`, `arb` |
| Base | 8453 | `base` |
| Polygon | 137 | `polygon`, `matic` |
| IoTeX | 4689 | `iotex` |
| BSC Testnet | 97 | `bsc-testnet` |
| opBNB Testnet | 5611 | `opbnb-testnet` |
| Sepolia | 11155111 | `sepolia` |
| Optimism Sepolia | 11155420 | `optimism-sepolia` |
| Arbitrum Sepolia | 421614 | `arbitrum-sepolia` |
| Base Sepolia | 84532 | `base-sepolia` |
| Polygon Amoy | 80002 | `polygon-amoy` |
| IoTeX Testnet | 4690 | `iotex-testnet` |

The RPC endpoints are fixed in `src/evm/chains.ts`; there is no environment variable to override them. BNB Greenfield (mainnet chain ID 1017, testnet 5600) is used only by the `gnfd_*` tools.

## Installation

```bash
# Run without installing
npx -y @nirholas/bnbchain-mcp@latest

# Or install globally and run the bnbchain-mcp binary
npm install -g @nirholas/bnbchain-mcp
bnbchain-mcp
```

| Mode | Command | Use for |
|------|---------|---------|
| stdio | `bnbchain-mcp` | Claude Desktop, Claude Code, Cursor, VS Code |
| Streamable HTTP | `bnbchain-mcp --http` | ChatGPT Developer Mode, remote clients (`/mcp`) |
| SSE | `bnbchain-mcp --sse` | Legacy clients (`/sse` and `/messages`) |

### From source

```bash
git clone https://github.com/nirholas/bnbchain-mcp
cd bnbchain-mcp
npm ci
npm run build        # tsup, writes build/
npm test             # vitest
npm start            # stdio server from build/
npm run start:http   # Streamable HTTP server from build/
```

## Configuration

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `PRIVATE_KEY` | Wallet private key used by write tools when a call does not pass one | none | No (read-only without it) |
| `PORT` | Port for `--http` and `--sse` modes | `3001` | No |
| `LOG_LEVEL` | `DEBUG`, `INFO`, `WARN` or `ERROR` | `INFO` | No |

```json
{
  "mcpServers": {
    "bnbchain-mcp": {
      "command": "npx",
      "args": ["-y", "@nirholas/bnbchain-mcp@latest"],
      "env": { "PRIVATE_KEY": "0x..." }
    }
  }
}
```

## Security

- Without `PRIVATE_KEY` the server only reads chain state.
- Tool schemas never include the key. It is applied after argument parsing.
- Inputs are validated with Zod schemas.
- Never put a real key in a config file you commit or share. Prefer a dedicated wallet with a small balance for agent use.
- Review quotes, simulations (`simulate_transaction`) and token checks (`analyze_token_security`, `check_approval_risks`) before approving a write.

Report vulnerabilities privately through the repository's [security advisories](https://github.com/nirholas/bnbchain-mcp/security/advisories/new). See [SECURITY.md](SECURITY.md).

## Hosted market-data endpoint

A separate hosted gateway at `https://modelcontextprotocol.name/mcp/bnbchain-mcp` (Streamable HTTP, no install) exposes 6 market-data tools: `get_price`, `get_market_overview`, `search_coins`, `get_bsc_defi`, `get_bnb_price` and `get_bsc_token`. It is not this 118-tool server. List its tools with:

```bash
curl -X POST https://modelcontextprotocol.name/mcp/bnbchain-mcp \
  -H "Content-Type: application/json" -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

It is also listed in the [SperaxOS MCP marketplace](https://chat.sperax.io/community/mcp) and the catalog at [modelcontextprotocol.name](https://modelcontextprotocol.name).

## Related MCP servers

This repository also contains two servers for centralized exchange APIs, each published from its own standalone repository: [Binance-MCP](https://github.com/nirholas/Binance-MCP) (`binance-mcp-server/`) and [Binance-US-MCP](https://github.com/nirholas/Binance-US-MCP) (`binance-us-mcp-server/`). They are separate from the BNB Chain server above and are not included in the npm package.

## Troubleshooting

- **The server will not start.** Check `node --version` (22.20+ or 24.5+ is required by `engines`). Clear the npx cache with `npm cache clean --force` or install globally.
- **Claude Desktop does not show the server.** Check the JSON is valid, restart the app completely, then read the MCP logs (macOS `~/Library/Logs/Claude/mcp*.log`, Windows `%APPDATA%\Claude\logs\mcp*.log`).
- **RPC errors or rate limiting.** The server uses public RPC endpoints fixed in `src/evm/chains.ts`. Retry later, or fork and change `rpcUrlMap` to use a dedicated provider.
- **A Greenfield call returns testnet data.** The `gnfd_*` tools default to testnet. Pass `network: "mainnet"`.

## FAQ

### What is BNB Chain MCP?
An MCP server, published on npm as `@nirholas/bnbchain-mcp`, that gives AI clients 118 tools for BNB Chain, opBNB and other EVM networks, 18 of them for BNB Greenfield decentralized storage.

### How do I install it in Claude, Cursor or VS Code?
See [Quick start](#quick-start). Every client launches `npx -y @nirholas/bnbchain-mcp@latest`; only the config file and key name differ (`mcpServers` for Claude Desktop and Cursor, `servers` for VS Code, `claude mcp add` for Claude Code).

### How do I run it over HTTP?
`npx -y @nirholas/bnbchain-mcp@latest --http` serves Streamable HTTP at `http://localhost:3001/mcp`; `--sse` serves the legacy SSE transport. `PORT` changes the port.

### Does it need a private key?
Only for tools that sign or send: contract writes, transfers, swaps, bridges, staking, votes, token creation and Greenfield writes. Set `PRIVATE_KEY` or pass a key in the tool call. Every other tool is read-only.

### Does it need API keys, and what does it cost?
No API keys. Tools read the chains through public RPC endpoints, so the only costs are the gas and fees of transactions you choose to sign. The npm package is free to download; see the license question below for usage terms.

### Which networks does it support?
BNB Smart Chain, opBNB, Ethereum, Optimism, Arbitrum One, Base, Polygon and IoTeX, plus their testnets, and BNB Greenfield. See [Supported networks](#supported-networks).

### Which Node.js versions are supported?
Node.js 22.20+ or 24.5+, as declared in `engines`.

### Is it affiliated with BNB Chain or Binance?
No. It is an independent project by nirholas.

### What license is it under?
All rights reserved. See [LICENSE](LICENSE). The code is public to read; use, copying, modification or redistribution needs the copyright owner's written permission.

## Contributing

Issues and pull requests are welcome. Build and test commands are in [AGENTS.md](AGENTS.md) and [CONTRIBUTING.md](CONTRIBUTING.md). After you change a tool, rebuild and run `node scripts/generate-docs.mjs` to refresh the tool and prompt docs and `llms-full.txt`.

## License

Copyright 2026 nirholas. All rights reserved. See [LICENSE](LICENSE).

## Credits

Built by [nich](https://x.com/nichxbt) ([github.com/nirholas](https://github.com/nirholas)) and the [Sperax Team](https://x.com/SperaxUSD) ([github.com/speraxos](https://github.com/speraxos), [github.com/sperax](https://github.com/sperax)). Thanks to the [Model Context Protocol](https://modelcontextprotocol.io) team and [viem](https://viem.sh).

## Star history

[![Star History Chart](https://api.star-history.com/svg?repos=nirholas/bnbchain-mcp&type=Date)](https://www.star-history.com/#nirholas/bnbchain-mcp&Date)

<!-- nirholas:watermark -->

---

<p align="center">
  Built by <a href="https://github.com/nirholas"><b>nirholas</b></a> | <a href="https://x.com/nichxbt">@nichxbt</a> | <a href="https://github.com/nirholas">github.com/nirholas</a>
</p>

<!-- /nirholas:watermark -->
