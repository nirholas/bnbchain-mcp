---
title: Supported networks
description: The 16 EVM networks the BNB Chain MCP server reads and writes (BNB Smart Chain, opBNB, Ethereum, Optimism, Arbitrum, Base, Polygon, IoTeX and testnets) with chain IDs, accepted names and BNB Greenfield chain IDs.
---

# Supported networks

Every EVM tool takes a `network` argument, a name or a chain ID. It defaults to `bsc`. Call `get_supported_networks` to list the accepted names from the running server.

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

Public RPC endpoints are fixed in `src/evm/chains.ts`; the server reads no environment variable to override them.

## BNB Greenfield

The `gnfd_*` tools take `network` as `testnet` (default, chain ID 5600) or `mainnet` (chain ID 1017). Pass `"network": "mainnet"` to use Greenfield mainnet.
