---
title: Prompts reference
description: The 34 prompt templates the BNB Chain MCP server registers for token, transaction, wallet, DeFi and Greenfield analysis, with their arguments.
---

# Prompts reference

The server registers **34 prompts**. Prompts are templates a client can offer to the user (for example as slash commands); each one tells the model which tools to call. Generated from `prompts/list` of version 1.0.5.

## `analyze_block`

Analyze a block and provide detailed information about its contents.

| Argument | Required | Description |
|---|---|---|
| `blockNumber` | no | Block number to explore. If not provided, latest block will be used. |
| `network` | no |  |

## `interact_with_contract`

Get guidance on interacting with a smart contract.

| Argument | Required | Description |
|---|---|---|
| `contractAddress` | yes | The contract address |
| `abiJson` | no | The contract ABI as a JSON string |
| `network` | no |  |

## `explain_evm_concept`

Get an explanation of an EVM concept.

| Argument | Required | Description |
|---|---|---|
| `concept` | yes | The EVM concept to explain (e.g., gas, nonce, etc.) |

## `compare_networks`

Compare different EVM-compatible networks.

| Argument | Required | Description |
|---|---|---|
| `networkList` | yes | Comma-separated list of networks to compare (e.g., 'bsc,opbnb,ethereum,optimism,base,etc.') |

## `analyze_token`

Analyze an ERC20 or NFT token.

| Argument | Required | Description |
|---|---|---|
| `tokenAddress` | yes | Token contract address to analyze |
| `network` | no |  |
| `tokenType` | no | Type of token to analyze (erc20, erc721/nft, or auto-detect). Defaults to auto. |
| `tokenId` | no | Token ID (required for NFT analysis) |

## `analyze_transaction`

Analyze a specific transaction.

| Argument | Required | Description |
|---|---|---|
| `txHash` | yes | Transaction hash to analyze |
| `network` | no |  |

## `analyze_address`

Analyze an EVM address.

| Argument | Required | Description |
|---|---|---|
| `address` | yes | Ethereum address to analyze |
| `network` | no |  |

## `analyze_swap`

Analyze a potential token swap and provide recommendations.

| Argument | Required | Description |
|---|---|---|
| `tokenIn` | yes | Token to sell |
| `tokenOut` | yes | Token to buy |
| `amount` | yes | Amount to swap |
| `network` | yes | Network to swap on |

## `optimize_swap_route`

Find the most optimal route for a large swap to minimize price impact.

| Argument | Required | Description |
|---|---|---|
| `tokenIn` | yes | Token to sell |
| `tokenOut` | yes | Token to buy |
| `amount` | yes | Total amount to swap |

## `analyze_bridge_route`

Analyze and recommend the best bridge route for a cross-chain transfer.

| Argument | Required | Description |
|---|---|---|
| `token` | yes | Token to bridge |
| `amount` | yes | Amount to bridge |
| `sourceChain` | yes | Source blockchain |
| `destChain` | yes | Destination blockchain |

## `bridge_portfolio`

Help user bridge assets across multiple chains for portfolio optimization.

| Argument | Required | Description |
|---|---|---|
| `wallet` | yes | Wallet address to analyze |
| `targetChain` | yes | Target chain to consolidate assets |

## `optimize_gas`

Analyze and provide gas optimization recommendations for transactions.

| Argument | Required | Description |
|---|---|---|
| `network` | yes | Target network |
| `transactionType` | yes | Type of transaction (swap, transfer, etc.) |

## `compare_chain_costs`

Compare transaction costs across different chains.

| Argument | Required | Description |
|---|---|---|
| `transactionType` | yes | Type of transaction |
| `amount` | yes | Amount being transacted (for context) |

## `batch_portfolio_check`

Check a complete portfolio using multicall for efficiency.

| Argument | Required | Description |
|---|---|---|
| `address` | yes | Wallet address to analyze |
| `network` | yes | Network to check |

## `optimize_batch_calls`

Help optimize multiple contract calls into efficient batches.

| Argument | Required | Description |
|---|---|---|
| `calls` | yes | Description of the calls you need to make |

## `analyze_contract_activity`

Analyze event activity for a contract to understand usage patterns.

| Argument | Required | Description |
|---|---|---|
| `contractAddress` | yes | Contract address to analyze |
| `network` | yes | Network |

## `track_wallet_activity`

Track all event activity for a specific wallet.

| Argument | Required | Description |
|---|---|---|
| `walletAddress` | yes | Wallet address to track |
| `network` | yes | Network |

## `security_audit`

Perform a comprehensive security audit on a token or contract.

| Argument | Required | Description |
|---|---|---|
| `contractAddress` | yes | Contract address to audit |
| `network` | yes | Network |

## `wallet_security_review`

Review wallet security including approvals and interaction history.

| Argument | Required | Description |
|---|---|---|
| `walletAddress` | yes | Wallet address to review |
| `network` | yes | Network |

## `analyze_staking_opportunity`

Analyze a staking opportunity for risks and rewards.

| Argument | Required | Description |
|---|---|---|
| `stakingContract` | yes | Staking contract address |
| `network` | yes | Network |

## `optimize_staking_strategy`

Help optimize staking positions across protocols.

| Argument | Required | Description |
|---|---|---|
| `walletAddress` | yes | Wallet address |
| `network` | yes | Network |

## `create_gasless_approval`

Help create a gasless token approval using EIP-2612 permit.

| Argument | Required | Description |
|---|---|---|
| `tokenAddress` | yes | Token contract address |
| `spender` | yes | Address to approve |
| `amount` | yes | Amount to approve |

## `verify_signature_authenticity`

Verify that a signature is authentic and from the expected signer.

| Argument | Required | Description |
|---|---|---|
| `signature` | yes | Signature to verify |
| `message` | yes | Original message |
| `expectedSigner` | yes | Expected signer address |

## `analyze_lending_position`

Analyze a lending position and provide risk assessment.

| Argument | Required | Description |
|---|---|---|
| `walletAddress` | yes | Wallet address |
| `network` | yes | Network |

## `optimize_lending_strategy`

Help optimize lending and borrowing strategy.

| Argument | Required | Description |
|---|---|---|
| `goal` | yes | User's goal (e.g., maximize yield, minimize risk) |
| `network` | yes | Network |

## `price_analysis`

Get comprehensive price analysis for assets.

| Argument | Required | Description |
|---|---|---|
| `assets` | yes | Comma-separated list of assets (e.g., ETH, BTC, USDC) |
| `network` | yes | Network to check prices on |

## `monitor_price_feeds`

Set up monitoring recommendations for price feeds.

| Argument | Required | Description |
|---|---|---|
| `protocol` | yes | Protocol that depends on these feeds |
| `assets` | yes | Assets to monitor |

## `full_portfolio_analysis`

Comprehensive portfolio analysis across chains.

| Argument | Required | Description |
|---|---|---|
| `address` | yes | Wallet address to analyze |

## `portfolio_rebalance`

Get rebalancing recommendations for a portfolio.

| Argument | Required | Description |
|---|---|---|
| `address` | yes | Wallet address |
| `targetAllocation` | yes | Target allocation (e.g., '50% ETH, 30% stables, 20% others') |

## `ens_profile_lookup`

Get a complete ENS profile for a name or address.

| Argument | Required | Description |
|---|---|---|
| `identifier` | yes | ENS name or Ethereum address |

## `identify_addresses`

Identify multiple addresses by their ENS names.

| Argument | Required | Description |
|---|---|---|
| `addresses` | yes | Comma-separated list of addresses |

## `analyze_proposal`

Analyze a governance proposal in detail.

| Argument | Required | Description |
|---|---|---|
| `governorAddress` | yes | Governor contract address |
| `proposalId` | yes | Proposal ID |
| `network` | yes | Network |

## `governance_participation`

Help user participate in governance.

| Argument | Required | Description |
|---|---|---|
| `walletAddress` | yes | User's wallet address |
| `governorAddress` | yes | Governor contract address |
| `network` | yes | Network |

## `analyze_overdue_buckets`

Analyze buckets with overdue payments or low balance.

| Argument | Required | Description |
|---|---|---|
| `bucketName` | yes | The name of the bucket to analyze |
| `network` | yes | The network to use, greenfield testnet or greenfield mainnet |

