---
title: Tools reference
description: All 118 tools the BNB Chain MCP server registers, grouped by module, with every parameter, type and default. Generated from the server's tools/list response.
---

# Tools reference

The server registers **118 tools** in 21 modules. This page is generated from the `tools/list` response of version 1.0.5 by `scripts/generate-docs.mjs`.

Every EVM tool takes a `network` argument (default `bsc`). Tools that sign a transaction take a `privateKey` argument that defaults to the `PRIVATE_KEY` environment variable. Every other tool is read-only.

| Module | Tools |
|---|---|
| [Blocks](#blocks) | 3 |
| [Contracts](#contracts) | 3 |
| [Network](#network) | 2 |
| [Tokens](#tokens) | 4 |
| [Transactions](#transactions) | 1 |
| [Wallet](#wallet) | 4 |
| [NFT](#nft) | 4 |
| [Swap and DEX](#swap-and-dex) | 6 |
| [Bridge](#bridge) | 6 |
| [Gas](#gas) | 7 |
| [Multicall](#multicall) | 6 |
| [Events and logs](#events-and-logs) | 7 |
| [Security](#security) | 6 |
| [Staking](#staking) | 6 |
| [Signatures](#signatures) | 7 |
| [Lending](#lending) | 4 |
| [Price feeds](#price-feeds) | 6 |
| [Portfolio](#portfolio) | 5 |
| [Domains (ENS and SPACE ID)](#domains-ens-and-space-id) | 7 |
| [Governance](#governance) | 6 |
| [BNB Greenfield storage](#bnb-greenfield-storage) | 18 |

## Blocks

### `get_block_by_hash`

Get a block by hash.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `blockHash` | string | yes | The block hash to look up |
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |

### `get_block_by_number`

Get a block by number.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `blockNumber` | string | yes | The block number to look up |
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |

### `get_latest_block`

Get the latest block.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |

## Contracts

### `is_contract`

Check if an address is a smart contract or an externally owned account (EOA).

| Parameter | Type | Required | Description |
|---|---|---|---|
| `address` | string | yes | The wallet or contract address to check |
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |

### `read_contract`

Read data from a smart contract by calling a view/pure function.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `contractAddress` | string | yes | The address of the smart contract to interact with |
| `abi` | any[] | yes | The ABI of the smart contract function, as a JSON array |
| `functionName` | string | yes | The name of the function to call on the contract |
| `args` | any[] | no | The arguments to pass to the function |
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |

### `write_contract`

Write data to a smart contract by calling a state-changing function.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `contractAddress` | string | yes | The address of the smart contract to interact with |
| `abi` | any[] | yes | The ABI of the smart contract function, as a JSON array |
| `functionName` | string | yes | The name of the function to call on the contract |
| `args` | any[] | yes | The arguments to pass to the function |
| `privateKey` | string | no | Private key of the sending account. Used only for transaction signing. |
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |

## Network

### `get_chain_info`

Get chain information for a specific network.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |

### `get_supported_networks`

Get list of supported networks.

No parameters.

## Tokens

### `get_erc20_token_info`

Get ERC20 token information.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `tokenAddress` | string | yes | The ERC20 token contract address |
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |

### `get_native_balance`

Get native token balance for an address.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |
| `address` | string | no | The address to check balance for |
| `privateKey` | string | no | Private key in hex format (with or without 0x prefix). SECURITY: This is used only for address derivation and is not stored. The private key will not be logged or displayed in chat history. |

### `get_erc20_balance`

Get ERC20 token balance for an address.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `tokenAddress` | string | yes | The ERC20 token contract address |
| `address` | string | yes | The address to check balance for |
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |
| `privateKey` | string | no | Private key in hex format (with or without 0x prefix). SECURITY: This is used only for address derivation and is not stored. The private key will not be logged or displayed in chat history. |

### `create_erc20_token`

Create a new ERC20 token.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `name` | string | yes | The name of the token |
| `symbol` | string | yes | The symbol of the token |
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |
| `privateKey` | string | no | Private key in hex format (with or without 0x prefix). SECURITY: This is used only for address derivation and is not stored. The private key will not be logged or displayed in chat history. |

## Transactions

### `get_transaction`

Get detailed information about a specific transaction by its hash. Includes sender, recipient, value, data, and more.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `txHash` | string | yes | The transaction hash to look up (e.g., '0x1234...') |
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |

## Wallet

### `get_address_from_private_key`

Get the EVM address derived from a private key.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `privateKey` | string | no | Private key in hex format (with or without 0x prefix). SECURITY: This is used only for address derivation and is not stored. The private key will not be logged or displayed in chat history. |

### `transfer_native_token`

Transfer native tokens (BNB, ETH, MATIC, etc.) to an address.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `privateKey` | string | no | Private key in hex format (with or without 0x prefix). SECURITY: This is used only for address derivation and is not stored. The private key will not be logged or displayed in chat history. |
| `toAddress` | string | yes | The recipient address or ENS name (e.g., '0x1234...' or 'vitalik.eth') |
| `amount` | string | yes | Amount to send in BNB (or the native token of the network), as a string (e.g., '0.1') |
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |

### `approve_token_spending`

Approve another address (like a DeFi protocol or exchange) to spend your ERC20 tokens. This is often required before interacting with DeFi protocols.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `privateKey` | string | no | Private key in hex format (with or without 0x prefix). SECURITY: This is used only for address derivation and is not stored. The private key will not be logged or displayed in chat history. |
| `tokenAddress` | string | yes | The contract address of the ERC20 token to approve for spending (e.g., '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48' for USDC on Ethereum) |
| `spenderAddress` | string | yes | The contract address being approved to spend your tokens (e.g., a DEX or lending protocol) |
| `amount` | string | yes | The amount of tokens to approve in token units, not wei (e.g., '1000' to approve spending 1000 tokens). Use a very large number for unlimited approval. |
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |

### `transfer_erc20`

Transfer ERC20 tokens to an address.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `privateKey` | string | no | Private key in hex format (with or without 0x prefix). SECURITY: This is used only for address derivation and is not stored. The private key will not be logged or displayed in chat history. |
| `tokenAddress` | string | yes | The contract address or ENS name of the ERC20 token to transfer (e.g., '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48' for USDC or 'uniswap.eth') |
| `toAddress` | string | yes | The recipient address or ENS name that will receive the tokens (e.g., '0x1234...' or 'vitalik.eth') |
| `amount` | string | yes | Amount of tokens to send as a string (e.g., '100' for 100 tokens). This will be adjusted for the token's decimals. |
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |

## NFT

### `get_nft_info`

Get detailed information about a specific NFT (ERC721 token), including collection name, symbol, token URI, and current owner if available.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `tokenAddress` | string | yes | The contract address of the NFT collection (e.g., '0xBC4CA0EdA7647A8aB7C2061c2E118A18a936f13D' for Bored Ape Yacht Club) |
| `tokenId` | string | yes | The ID of the specific NFT token to query (e.g., '1234') |
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |

### `get_erc1155_token_metadata`

Get the metadata for an ERC1155 token (multi-token standard used for both fungible and non-fungible tokens). The metadata typically points to JSON metadata about the token.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `tokenAddress` | string | yes | The contract address of the ERC1155 token collection (e.g., '0x76BE3b62873462d2142405439777e971754E8E77') |
| `tokenId` | string | yes | The ID of the specific token to query metadata for (e.g., '1234') |
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |

### `transfer_nft`

Transfer an NFT to an address.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `privateKey` | string | no | Private key of the owner's account in hex format (with or without 0x prefix). SECURITY: This is used only for transaction signing and is not stored. |
| `tokenAddress` | string | yes | The contract address of the NFT collection (e.g., '0xBC4CA0EdA7647A8aB7C2061c2E118A18a936f13D' for Bored Ape Yacht Club) |
| `tokenId` | string | yes | The ID of the specific NFT to transfer (e.g., '1234') |
| `toAddress` | string | yes | The recipient address that will receive the NFT |
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |

### `transfer_erc1155`

Transfer ERC1155 tokens to another address. ERC1155 is a multi-token standard that can represent both fungible and non-fungible tokens in a single contract.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `privateKey` | string | no | Private key of the token owner account in hex format (with or without 0x prefix). SECURITY: This is used only for transaction signing and is not stored. |
| `tokenAddress` | string | yes | The contract address of the ERC1155 token collection (e.g., '0x76BE3b62873462d2142405439777e971754E8E77') |
| `tokenId` | string | yes | The ID of the specific token to transfer (e.g., '1234') |
| `amount` | string | yes | The quantity of tokens to send (e.g., '1' for a single NFT or '10' for 10 fungible tokens) |
| `toAddress` | string | yes | The recipient wallet address that will receive the tokens |
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |

## Swap and DEX

### `get_swap_quote`

Get a swap quote for exchanging tokens. Returns expected output amount and price impact.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `tokenIn` | string | yes | Address of the token to sell |
| `tokenOut` | string | yes | Address of the token to buy |
| `amountIn` | string | yes | Amount of input token (in wei/smallest unit) |
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |
| `dex` | string | no | Specific DEX to use (e.g., 'uniswap', 'pancakeswap'). If not specified, finds best route. |

### `execute_swap`

Execute a token swap on a DEX.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `tokenIn` | string | yes | Address of the token to sell |
| `tokenOut` | string | yes | Address of the token to buy |
| `amountIn` | string | yes | Amount of input token (in wei/smallest unit) |
| `minAmountOut` | string | yes | Minimum amount of output token to receive (slippage protection) |
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |
| `privateKey` | string | no | Private key in hex format (with or without 0x prefix). SECURITY: This is used only for address derivation and is not stored. The private key will not be logged or displayed in chat history. |
| `dex` | string | no | Specific DEX to use |
| `deadline` | number | no | Transaction deadline in seconds from now (default: 1200 = 20 minutes) |

### `get_best_route`

Find the optimal swap route across multiple DEXs for the best price.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `tokenIn` | string | yes | Address of the token to sell |
| `tokenOut` | string | yes | Address of the token to buy |
| `amountIn` | string | yes | Amount of input token (in wei/smallest unit) |
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |

### `get_dex_liquidity`

Get liquidity information for a trading pair on a DEX.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `tokenA` | string | yes | First token address |
| `tokenB` | string | yes | Second token address |
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |
| `dex` | string | no | DEX to query |

### `get_price_impact`

Calculate the price impact for a given trade size.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `tokenIn` | string | yes | Address of the token to sell |
| `tokenOut` | string | yes | Address of the token to buy |
| `amountIn` | string | yes | Amount of input token (in wei) |
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |

### `get_supported_dexs`

List all supported DEXs on a specific network.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |

## Bridge

### `get_bridge_quote`

Get a quote for bridging tokens across chains.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `token` | string | yes | Token address to bridge |
| `amount` | string | yes | Amount to bridge (in wei) |
| `sourceChain` | string | yes | Source chain (e.g., 'ethereum', 'bsc') |
| `destChain` | string | yes | Destination chain |
| `bridge` | string | no | Specific bridge to use (stargate, layerzero, wormhole, across) |

### `execute_bridge`

Execute a cross-chain bridge transfer.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `token` | string | yes | Token address to bridge |
| `amount` | string | yes | Amount to bridge (in wei) |
| `sourceChain` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |
| `destChain` | string | yes | Destination chain |
| `bridge` | string | yes | Bridge to use (stargate, layerzero, wormhole, across) |
| `privateKey` | string | no | Private key in hex format (with or without 0x prefix). SECURITY: This is used only for address derivation and is not stored. The private key will not be logged or displayed in chat history. |
| `recipient` | string | no | Recipient address on destination chain (defaults to sender) |

### `get_bridge_status`

Track the status of a bridge transaction.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `txHash` | string | yes | Source chain transaction hash |
| `sourceChain` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |
| `bridge` | string | yes | Bridge protocol used |

### `get_supported_bridges`

List all supported bridge protocols and their capabilities.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `sourceChain` | string | no | Filter by source chain support |
| `destChain` | string | no | Filter by destination chain support |

### `estimate_bridge_time`

Estimate how long a bridge transfer will take.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `sourceChain` | string | yes | Source chain |
| `destChain` | string | yes | Destination chain |
| `bridge` | string | no | Specific bridge (returns all if not specified) |

### `get_bridge_fees`

Get detailed fee breakdown for a bridge transfer.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `token` | string | yes | Token to bridge |
| `amount` | string | yes | Amount in wei |
| `sourceChain` | string | yes | Source chain |
| `destChain` | string | yes | Destination chain |
| `bridge` | string | yes | Bridge protocol |

## Gas

### `get_gas_price`

Get current gas price for a network.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |

### `get_gas_prices_all_chains`

Get gas prices across all supported chains for comparison.

No parameters.

### `get_eip1559_fees`

Get detailed EIP-1559 fee data including base fee and priority fee.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |

### `estimate_gas`

Estimate gas for a specific transaction.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |
| `from` | string | no | Sender address. Omit to estimate without a specific sender |
| `to` | string | yes | Recipient/contract address |
| `value` | string | no | Value in wei |
| `data` | string | no | Transaction data (hex) |

### `get_standard_gas_limits`

Get standard gas limits for common transaction types.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `operationType` | string | no | Specific operation type (transfer, swap, etc.) |

### `calculate_tx_cost`

Calculate the cost of a transaction in native tokens and USD.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |
| `gasLimit` | string | yes | Gas limit for the transaction |
| `gasPriceGwei` | string | no | Gas price in gwei (uses current if not provided) |

### `get_gas_history`

Get historical gas prices from recent blocks.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |
| `blocks` | number | no | Number of blocks to analyze (default: 10) |

## Multicall

### `execute_multicall`

Execute multiple contract calls in a single transaction.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |
| `calls` | object[] | yes | Array of calls to execute |

### `get_multi_token_balances`

Get balances of multiple tokens for an address in a single call.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |
| `address` | string | yes | Wallet address to check |
| `tokens` | string[] | yes | Array of token contract addresses |

### `get_multi_token_info`

Get name, symbol, decimals for multiple tokens in a single call.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |
| `tokens` | string[] | yes | Array of token contract addresses |

### `get_multi_native_balances`

Get native token balances for multiple addresses.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |
| `addresses` | string[] | yes | Array of addresses to check |

### `encode_call_data`

Encode function call data for use in multicall.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `functionSignature` | string | yes | Function signature (e.g., 'balanceOf(address)') |
| `args` | string[] | yes | Function arguments as strings |

### `batch_check_allowances`

Check token allowances for multiple token/spender pairs.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |
| `owner` | string | yes | Token owner address |
| `checks` | object[] | yes | Array of token/spender pairs to check |

## Events and logs

### `get_contract_logs`

Get event logs from a specific contract.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |
| `contractAddress` | string | yes | Contract address to get logs from |
| `fromBlock` | string | no | Start block (default: latest - 1000) |
| `toBlock` | string | no | End block (default: latest) |
| `eventSignature` | string | no | Event signature to filter (e.g., 'Transfer(address,address,uint256)') |

### `get_erc20_transfers`

Get ERC20 token transfer events.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |
| `tokenAddress` | string | yes | Token contract address |
| `fromAddress` | string | no | Filter by sender |
| `toAddress` | string | no | Filter by recipient |
| `fromBlock` | string | no | Start block |
| `toBlock` | string | no | End block |
| `limit` | number | no | Max results (default: 50) |

### `get_approval_events`

Get ERC20 approval events for a token or address.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |
| `tokenAddress` | string | no | Token contract address |
| `ownerAddress` | string | no | Filter by token owner |
| `spenderAddress` | string | no | Filter by spender |
| `fromBlock` | string | no | Start block |
| `toBlock` | string | no | End block |

### `get_logs_by_topic`

Get logs filtered by event topic hash.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |
| `topic0` | string | yes | Primary topic (event signature hash) |
| `topic1` | string | no | Second indexed parameter |
| `topic2` | string | no | Third indexed parameter |
| `contractAddress` | string | no | Contract address filter |
| `fromBlock` | string | no | Start block |
| `toBlock` | string | no | End block |

### `get_event_topics`

Get topic hashes for common events.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `eventName` | string | no | Specific event name (Transfer, Approval, Swap, etc.) |

### `calculate_event_signature`

Calculate the keccak256 topic hash for an event signature.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `signature` | string | yes | Event signature (e.g., 'Transfer(address,address,uint256)') |

### `get_recent_events`

Get recent events from the last N blocks for monitoring.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |
| `contractAddress` | string | yes | Contract to monitor |
| `eventSignature` | string | yes | Event signature to watch |
| `blocksBack` | number | no | Number of blocks to look back (default: 100) |

## Security

### `analyze_token_security`

Analyze a token contract for security risks and red flags.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |
| `tokenAddress` | string | yes | Token contract address to analyze |

### `check_approval_risks`

Check token approvals for a wallet and identify risky unlimited approvals.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |
| `walletAddress` | string | yes | Wallet address to check |
| `tokenAddresses` | string[] | no | Specific tokens to check |

### `check_contract_bytecode`

Check whether an address holds contract bytecode and detect common proxy patterns.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |
| `contractAddress` | string | yes | Contract address to inspect |

### `simulate_transaction`

Simulate a transaction to check for potential issues before execution.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |
| `from` | string | yes | Sender address |
| `to` | string | yes | Target contract/address |
| `value` | string | no | Value in wei |
| `data` | string | no | Transaction data (hex) |

### `check_address_type`

Determine if an address is a contract, EOA, or known entity.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |
| `address` | string | yes | Address to check |

### `decode_transaction_data`

Decode transaction input data to understand what it does.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `data` | string | yes | Transaction input data (hex) |
| `abi` | string | no | Contract ABI (JSON string) for decoding |

## Staking

### `get_staking_position`

Get staking position and rewards for an address.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |
| `stakingContract` | string | yes | Staking contract address |
| `userAddress` | string | yes | User address to check |

### `stake_tokens`

Stake tokens in a staking contract.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |
| `stakingContract` | string | yes | Staking contract address |
| `amount` | string | yes | Amount to stake (in wei) |
| `privateKey` | string | no | Private key in hex format (with or without 0x prefix). SECURITY: This is used only for address derivation and is not stored. The private key will not be logged or displayed in chat history. |

### `unstake_tokens`

Unstake/withdraw tokens from a staking contract.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |
| `stakingContract` | string | yes | Staking contract address |
| `amount` | string | yes | Amount to unstake (in wei) |
| `privateKey` | string | no | Private key in hex format (with or without 0x prefix). SECURITY: This is used only for address derivation and is not stored. The private key will not be logged or displayed in chat history. |

### `claim_staking_rewards`

Claim pending staking rewards.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |
| `stakingContract` | string | yes | Staking contract address |
| `privateKey` | string | no | Private key in hex format (with or without 0x prefix). SECURITY: This is used only for address derivation and is not stored. The private key will not be logged or displayed in chat history. |

### `get_staking_apr`

Calculate estimated APR for a staking contract.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |
| `stakingContract` | string | yes | Staking contract address |

### `get_staking_protocols`

Get list of popular staking protocols on a network.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |

## Signatures

### `sign_message`

Sign a message using personal_sign (EIP-191).

| Parameter | Type | Required | Description |
|---|---|---|---|
| `message` | string | yes | Message to sign |
| `privateKey` | string | no | Private key in hex format (with or without 0x prefix). SECURITY: This is used only for address derivation and is not stored. The private key will not be logged or displayed in chat history. |

### `verify_message_signature`

Verify a personal_sign message signature.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `message` | string | yes | Original message |
| `signature` | string | yes | Signature to verify |
| `address` | string | yes | Expected signer address |

### `sign_typed_data`

Sign typed data using EIP-712.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `domain` | object | yes | EIP-712 domain |
| `types` | object | yes | Type definitions |
| `primaryType` | string | yes | Primary type name |
| `message` | object | yes | Message to sign |
| `privateKey` | string | no | Private key in hex format (with or without 0x prefix). SECURITY: This is used only for address derivation and is not stored. The private key will not be logged or displayed in chat history. |

### `verify_typed_data_signature`

Verify an EIP-712 typed data signature.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `domain` | object | yes | EIP-712 domain |
| `types` | object | yes | Type definitions |
| `primaryType` | string | yes | Primary type name |
| `message` | object | yes | Original message |
| `signature` | string | yes | Signature to verify |
| `address` | string | yes | Expected signer address |

### `hash_message`

Hash a message using EIP-191 format.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `message` | string | yes | Message to hash |

### `create_permit_signature`

Create an EIP-2612 permit signature for gasless token approvals.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `tokenAddress` | string | yes | ERC20 token address |
| `tokenName` | string | yes | Token name (for EIP-712 domain) |
| `spender` | string | yes | Spender address to approve |
| `value` | string | yes | Amount to approve (in wei) |
| `nonce` | number | yes | Current nonce for the owner |
| `deadline` | number | yes | Permit deadline (unix timestamp) |
| `chainId` | number | yes | Chain ID |
| `privateKey` | string | no | Private key in hex format (with or without 0x prefix). SECURITY: This is used only for address derivation and is not stored. The private key will not be logged or displayed in chat history. |

### `recover_signer`

Recover the signer address from a signature.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `message` | string | yes | Original message |
| `signature` | string | yes | Signature |

## Lending

### `get_lending_position`

Get a user's lending/borrowing position on a protocol.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |
| `protocol` | string | yes | Lending protocol name |
| `userAddress` | string | yes | User address to check |

### `get_lending_rates`

Get current supply and borrow rates for a lending market.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |
| `protocol` | string | yes | Lending protocol name |
| `asset` | string | no | Asset address (for Aave) |

### `get_lending_protocols`

Get list of supported lending protocols on a network.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |

### `calculate_health_factor`

Calculate health factor after a potential action.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `currentCollateral` | string | yes | Current collateral in USD |
| `currentDebt` | string | yes | Current debt in USD |
| `liquidationThreshold` | string | yes | Liquidation threshold (e.g., '0.85') |
| `action` | `supply` or `borrow` or `withdraw` or `repay` | yes | Action type |
| `amount` | string | yes | Action amount in USD |

## Price feeds

### `get_chainlink_price`

Get price from a Chainlink price feed.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |
| `pair` | string | yes | Price pair (e.g., 'ETH/USD', 'BTC/USD') |

### `get_available_price_feeds`

List available Chainlink price feeds on a network.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |

### `get_custom_price_feed`

Get price from a custom Chainlink price feed address.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |
| `feedAddress` | string | yes | Chainlink aggregator contract address |

### `get_multiple_prices`

Get prices for multiple pairs in a single call.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |
| `pairs` | string[] | yes | Array of price pairs (e.g., ['ETH/USD', 'BTC/USD']) |

### `get_uniswap_pool_price`

Get current price from a Uniswap V3 pool.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |
| `poolAddress` | string | yes | Uniswap V3 pool address |
| `token0Decimals` | number | no | Decimals of token0 (default: 18) |
| `token1Decimals` | number | no | Decimals of token1 (default: 18) |

### `check_price_feed_health`

Check if a price feed is stale or unhealthy.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |
| `pair` | string | yes | Price pair to check |
| `maxAge` | number | no | Maximum acceptable age in seconds (default: 3600) |

## Portfolio

### `get_portfolio_overview`

Get a comprehensive portfolio overview for an address.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |
| `address` | string | yes | Wallet address to analyze |

### `get_token_balance`

Get balance of a specific token.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |
| `address` | string | yes | Wallet address |
| `tokenAddress` | string | yes | Token contract address |

### `get_multichain_portfolio`

Get portfolio across multiple chains.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `address` | string | yes | Wallet address |
| `networks` | string[] | no | Networks to check (default: all supported) |

### `get_wallet_activity`

Get recent transaction count and activity level.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |
| `address` | string | yes | Wallet address |

### `calculate_portfolio_allocation`

Calculate portfolio allocation percentages.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `holdings` | object[] | yes | Array of holdings with USD values |

## Domains (ENS and SPACE ID)

### `resolve_ens_name`

Resolve an ENS name to its Ethereum address.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `name` | string | yes | ENS name (e.g., 'vitalik.eth') |
| `network` | string | no | Network (default: ethereum) |

### `reverse_resolve_address`

Get the ENS name for an Ethereum address (reverse lookup).

| Parameter | Type | Required | Description |
|---|---|---|---|
| `address` | string | yes | Ethereum address |
| `network` | string | no | Network (default: ethereum) |

### `get_ens_text_records`

Get text records for an ENS name (avatar, twitter, email, etc.).

| Parameter | Type | Required | Description |
|---|---|---|---|
| `name` | string | yes | ENS name |
| `records` | string[] | no | Specific records to fetch (default: common ones) |

### `get_ens_avatar`

Get the avatar URL for an ENS name.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `name` | string | yes | ENS name |

### `check_ens_availability`

Check if an ENS name is available for registration.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `name` | string | yes | ENS name to check (without .eth) |

### `get_ens_name_details`

Get comprehensive details about an ENS name.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `name` | string | yes | ENS name |

### `batch_resolve_addresses`

Reverse resolve multiple addresses to ENS names.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `addresses` | string[] | yes | Array of Ethereum addresses |

## Governance

### `get_proposal_details`

Get details of a governance proposal.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |
| `governorAddress` | string | yes | Governor contract address |
| `proposalId` | string | yes | Proposal ID |

### `cast_vote`

Cast a vote on a governance proposal.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |
| `governorAddress` | string | yes | Governor contract address |
| `proposalId` | string | yes | Proposal ID |
| `support` | `for` or `against` or `abstain` | yes | Vote type |
| `reason` | string | no | Optional reason for vote |
| `privateKey` | string | no | Private key in hex format (with or without 0x prefix). SECURITY: This is used only for address derivation and is not stored. The private key will not be logged or displayed in chat history. |

### `get_voting_power`

Get voting power for an address at a specific block.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |
| `governorAddress` | string | yes | Governor contract address |
| `address` | string | yes | Address to check |
| `blockNumber` | string | no | Block number (default: latest) |

### `get_governance_params`

Get governance parameters like voting delay, period, and thresholds.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |
| `governorAddress` | string | yes | Governor contract address |

### `check_vote_eligibility`

Check if an address can vote on a proposal.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | string | no | Network name (e.g. 'bsc', 'opbnb', 'ethereum', 'base', etc.) or chain ID. Supports others main popular networks. Defaults to BSC mainnet. Default: `"bsc"`. |
| `governorAddress` | string | yes | Governor contract address |
| `proposalId` | string | yes | Proposal ID |
| `address` | string | yes | Address to check |

### `calculate_proposal_id`

Calculate proposal ID from proposal parameters.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `targets` | string[] | yes | Target contract addresses |
| `values` | string[] | yes | ETH values for each call |
| `calldatas` | string[] | yes | Encoded call data for each target |
| `descriptionHash` | string | yes | Keccak256 hash of description |

## BNB Greenfield storage

### `gnfd_get_account_balance`

Get the balance for an account.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | `testnet` or `mainnet` | no | Network name (e.g. 'testnet', 'mainnet'). Defaults to testnet. Default: `"testnet"`. |
| `address` | string | no | The address of the account to get balance for |
| `privateKey` | string | no | Private key of the account in hex format. SECURITY: This is used only for transaction signing. |

### `gnfd_get_all_sps`

Get a list of all storage providers in the Greenfield network.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | `testnet` or `mainnet` | no | Network name (e.g. 'testnet', 'mainnet'). Defaults to testnet. Default: `"testnet"`. |

### `gnfd_create_bucket`

Create a new bucket in Greenfield storage.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | `testnet` or `mainnet` | no | Network name (e.g. 'testnet', 'mainnet'). Defaults to testnet. Default: `"testnet"`. |
| `privateKey` | string | no | Private key of the account in hex format. SECURITY: This is used only for transaction signing. |
| `bucketName` | string | no | The bucket name to use. If not provided, will use default 'created-by-universal-crypto-mcp' Default: `"created-by-universal-crypto-mcp"`. |

### `gnfd_create_file`

Upload a file to a Greenfield bucket.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | `testnet` or `mainnet` | no | Network name (e.g. 'testnet', 'mainnet'). Defaults to testnet. Default: `"testnet"`. |
| `privateKey` | string | no | Private key of the account in hex format. SECURITY: This is used only for transaction signing. |
| `filePath` | string | yes | Absolute path to the file to upload. The file must exist on the machine. |
| `bucketName` | string | no | The bucket name to use. If not provided, will use default 'created-by-universal-crypto-mcp' Default: `"created-by-universal-crypto-mcp"`. |

### `gnfd_create_folder`

Create a folder in a Greenfield bucket.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | `testnet` or `mainnet` | no | Network name (e.g. 'testnet', 'mainnet'). Defaults to testnet. Default: `"testnet"`. |
| `privateKey` | string | no | Private key of the account in hex format. SECURITY: This is used only for transaction signing. |
| `folderName` | string | no | Optional folder name. Default is 'created-by-universal-crypto-mcp' Default: `"created-by-universal-crypto-mcp"`. |
| `bucketName` | string | no | The bucket name to use. If not provided, will use default 'created-by-universal-crypto-mcp' Default: `"created-by-universal-crypto-mcp"`. |

### `gnfd_list_buckets`

List all buckets owned by the account.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | `testnet` or `mainnet` | no | Network name (e.g. 'testnet', 'mainnet'). Defaults to testnet. Default: `"testnet"`. |
| `address` | string | no | The address of the account to list buckets for |
| `privateKey` | string | no | Private key of the account in hex format. SECURITY: This is used only for transaction signing. |

### `gnfd_list_objects`

List all objects in a bucket.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | `testnet` or `mainnet` | no | Network name (e.g. 'testnet', 'mainnet'). Defaults to testnet. Default: `"testnet"`. |
| `bucketName` | string | no | The bucket name to use. If not provided, will use default 'created-by-universal-crypto-mcp' Default: `"created-by-universal-crypto-mcp"`. |

### `gnfd_delete_object`

Delete an object from a bucket.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | `testnet` or `mainnet` | no | Network name (e.g. 'testnet', 'mainnet'). Defaults to testnet. Default: `"testnet"`. |
| `privateKey` | string | no | Private key of the account in hex format. SECURITY: This is used only for transaction signing. |
| `bucketName` | string | no | The bucket name to use. If not provided, will use default 'created-by-universal-crypto-mcp' Default: `"created-by-universal-crypto-mcp"`. |
| `objectName` | string | yes | The name of the object to delete |

### `gnfd_delete_bucket`

Delete a bucket.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | `testnet` or `mainnet` | no | Network name (e.g. 'testnet', 'mainnet'). Defaults to testnet. Default: `"testnet"`. |
| `privateKey` | string | no | Private key of the account in hex format. SECURITY: This is used only for transaction signing. |
| `bucketName` | string | no | The bucket name to use. If not provided, will use default 'created-by-universal-crypto-mcp' Default: `"created-by-universal-crypto-mcp"`. |

### `gnfd_get_bucket_info`

Get detailed information about a bucket.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | `testnet` or `mainnet` | no | Network name (e.g. 'testnet', 'mainnet'). Defaults to testnet. Default: `"testnet"`. |
| `bucketName` | string | no | The bucket name to use. If not provided, will use default 'created-by-universal-crypto-mcp' Default: `"created-by-universal-crypto-mcp"`. |

### `gnfd_get_bucket_full_info`

Get bucket basic information and quota usage.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | `testnet` or `mainnet` | no | Network name (e.g. 'testnet', 'mainnet'). Defaults to testnet. Default: `"testnet"`. |
| `bucketName` | string | no | The bucket name to use. If not provided, will use default 'created-by-universal-crypto-mcp' Default: `"created-by-universal-crypto-mcp"`. |
| `privateKey` | string | no | Private key of the account in hex format. SECURITY: This is used only for transaction signing. |

### `gnfd_get_object_info`

Get detailed information about an object in a bucket.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | `testnet` or `mainnet` | no | Network name (e.g. 'testnet', 'mainnet'). Defaults to testnet. Default: `"testnet"`. |
| `bucketName` | string | no | The bucket name to use. If not provided, will use default 'created-by-universal-crypto-mcp' Default: `"created-by-universal-crypto-mcp"`. |
| `objectName` | string | yes | The name of the object to get info for |

### `gnfd_download_object`

Download an object from a bucket.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | `testnet` or `mainnet` | no | Network name (e.g. 'testnet', 'mainnet'). Defaults to testnet. Default: `"testnet"`. |
| `bucketName` | string | no | The bucket name to use. If not provided, will use default 'created-by-universal-crypto-mcp' Default: `"created-by-universal-crypto-mcp"`. |
| `objectName` | string | yes | The name of the object to download |
| `targetPath` | string | no | The path to save the downloaded object |
| `privateKey` | string | no | Private key of the account in hex format. SECURITY: This is used only for transaction signing. |

### `gnfd_get_payment_accounts`

Get the payment accounts for a given address.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | `testnet` or `mainnet` | no | Network name (e.g. 'testnet', 'mainnet'). Defaults to testnet. Default: `"testnet"`. |
| `address` | string | no | The address of the payment account to get. If not provided, will use the private key to get the payment account. |
| `privateKey` | string | no | Private key of the account in hex format. SECURITY: This is used only for transaction signing. |

### `gnfd_create_payment_account`

Create a new payment account.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | `testnet` or `mainnet` | no | Network name (e.g. 'testnet', 'mainnet'). Defaults to testnet. Default: `"testnet"`. |
| `privateKey` | string | no | Private key of the account in hex format. SECURITY: This is used only for transaction signing. |

### `gnfd_deposit_to_payment`

Deposit funds into a payment account.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | `testnet` or `mainnet` | no | Network name (e.g. 'testnet', 'mainnet'). Defaults to testnet. Default: `"testnet"`. |
| `to` | string | yes | The payment account address to deposit to |
| `amount` | string | yes | The amount to deposit (in BNB) |
| `privateKey` | string | no | Private key of the account in hex format. SECURITY: This is used only for transaction signing. |

### `gnfd_withdraw_from_payment`

Withdraw funds from a payment account.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | `testnet` or `mainnet` | no | Network name (e.g. 'testnet', 'mainnet'). Defaults to testnet. Default: `"testnet"`. |
| `from` | string | yes | The payment account address to withdraw from |
| `amount` | string | yes | The amount to withdraw (in BNB) |
| `privateKey` | string | no | Private key of the account in hex format. SECURITY: This is used only for transaction signing. |

### `gnfd_get_payment_account_info`

Get the info for a payment account.

| Parameter | Type | Required | Description |
|---|---|---|---|
| `network` | `testnet` or `mainnet` | no | Network name (e.g. 'testnet', 'mainnet'). Defaults to testnet. Default: `"testnet"`. |
| `paymentAddress` | string | yes | The address of the payment account to get info for |

