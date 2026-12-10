import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"
import { formatUnits, getAddress, isAddress, type Address, type Hex, type PublicClient } from "viem"
import { privateKeyToAccount } from "viem/accounts"
import { z } from "zod"

import { getPublicClient, getWalletClient } from "@/evm/services/clients.js"
import { errorMessage, mcpToolRes } from "@/utils/helper.js"
import { defaultNetworkParam, privateKeyParam } from "../common/types.js"

// Popular DEX Router addresses by chain
const DEX_ROUTERS: Record<string, Record<string, Address>> = {
  bsc: {
    pancakeswap: "0x10ED43C718714eb63d5aA57B78B54704E256024E",
    uniswap: "0x4752ba5DBc23f44D87826276BF6Fd6b1C372aD24"
  },
  ethereum: {
    uniswap: "0x68b3465833fb72A70ecDF485E0e4C7bD8665Fc45",
    sushiswap: "0xd9e1cE17f2641f24aE83637ab66a2cca9C378B9F"
  },
  arbitrum: {
    uniswap: "0x68b3465833fb72A70ecDF485E0e4C7bD8665Fc45",
    sushiswap: "0x1b02dA8Cb0d097eB8D57A175b88c7D8b47997506",
    camelot: "0xc873fEcbd354f5A56E00E710B90EF4201db2448d"
  },
  polygon: {
    uniswap: "0x68b3465833fb72A70ecDF485E0e4C7bD8665Fc45",
    quickswap: "0xa5E0829CaCEd8fFDD4De3c43696c57F7D7A678ff"
  },
  base: {
    uniswap: "0x2626664c2603336E57B271c5C0b26F421741e481",
    aerodrome: "0xcF77a3Ba9A5CA399B7c97c74d54e5b1Beb874E43"
  }
}

// Standard ERC20 ABI for approvals
const ERC20_ABI = [
  {
    name: "approve",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "spender", type: "address" },
      { name: "amount", type: "uint256" }
    ],
    outputs: [{ name: "", type: "bool" }]
  },
  {
    name: "allowance",
    type: "function",
    stateMutability: "view",
    inputs: [
      { name: "owner", type: "address" },
      { name: "spender", type: "address" }
    ],
    outputs: [{ name: "", type: "uint256" }]
  }
] as const

// Uniswap V2 factory, pair and token reads used by get_dex_liquidity
const V2_FACTORY_ABI = [
  {
    name: "getPair",
    type: "function",
    stateMutability: "view",
    inputs: [
      { name: "tokenA", type: "address" },
      { name: "tokenB", type: "address" }
    ],
    outputs: [{ name: "pair", type: "address" }]
  }
] as const

const V2_PAIR_ABI = [
  { name: "token0", type: "function", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "address" }] },
  { name: "token1", type: "function", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "address" }] },
  { name: "totalSupply", type: "function", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint256" }] },
  {
    name: "getReserves",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [
      { name: "reserve0", type: "uint112" },
      { name: "reserve1", type: "uint112" },
      { name: "blockTimestampLast", type: "uint32" }
    ]
  }
] as const

const ERC20_METADATA_ABI = [
  { name: "symbol", type: "function", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "string" }] },
  { name: "decimals", type: "function", stateMutability: "view", inputs: [], outputs: [{ name: "", type: "uint8" }] }
] as const

const ZERO_ADDRESS = "0x0000000000000000000000000000000000000000"

// Uniswap V2 Router ABI
const UNISWAP_V2_ROUTER_ABI = [
  {
    name: "factory",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "address" }]
  },
  {
    name: "getAmountsOut",
    type: "function",
    stateMutability: "view",
    inputs: [
      { name: "amountIn", type: "uint256" },
      { name: "path", type: "address[]" }
    ],
    outputs: [{ name: "amounts", type: "uint256[]" }]
  },
  {
    name: "swapExactTokensForTokens",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "amountIn", type: "uint256" },
      { name: "amountOutMin", type: "uint256" },
      { name: "path", type: "address[]" },
      { name: "to", type: "address" },
      { name: "deadline", type: "uint256" }
    ],
    outputs: [{ name: "amounts", type: "uint256[]" }]
  },
  {
    name: "swapExactETHForTokens",
    type: "function",
    stateMutability: "payable",
    inputs: [
      { name: "amountOutMin", type: "uint256" },
      { name: "path", type: "address[]" },
      { name: "to", type: "address" },
      { name: "deadline", type: "uint256" }
    ],
    outputs: [{ name: "amounts", type: "uint256[]" }]
  },
  {
    name: "swapExactTokensForETH",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "amountIn", type: "uint256" },
      { name: "amountOutMin", type: "uint256" },
      { name: "path", type: "address[]" },
      { name: "to", type: "address" },
      { name: "deadline", type: "uint256" }
    ],
    outputs: [{ name: "amounts", type: "uint256[]" }]
  }
] as const

/**
 * Price impact of selling amountIn along path on a V2 router, as a percentage
 * with four decimals. The reference price is the router's own quote for a
 * thousandth of the trade, so the pool fee cancels out and only the move of the
 * price caused by the trade size remains. Returns null when the trade is too
 * small to probe (under 1000 units) or the probe quotes zero output.
 */
export async function measurePriceImpact(
  client: PublicClient,
  router: Address,
  path: Address[],
  amountIn: bigint
): Promise<{ percent: string; fullAmountOut: bigint } | { percent: null; fullAmountOut: bigint }> {
  const full = await client.readContract({ address: router, abi: UNISWAP_V2_ROUTER_ABI, functionName: "getAmountsOut", args: [amountIn, path] })
  const fullAmountOut = full[full.length - 1]
  const probeIn = amountIn / 1000n
  if (probeIn === 0n) return { percent: null, fullAmountOut }
  const probe = await client.readContract({ address: router, abi: UNISWAP_V2_ROUTER_ABI, functionName: "getAmountsOut", args: [probeIn, path] })
  const probeOut = probe[probe.length - 1]
  if (probeOut === 0n) return { percent: null, fullAmountOut }
  const ratioMicro = (fullAmountOut * probeIn * 1_000_000n) / (probeOut * amountIn)
  const impactMicro = ratioMicro >= 1_000_000n ? 0n : 1_000_000n - ratioMicro
  return { percent: (Number(impactMicro) / 10_000).toFixed(4), fullAmountOut }
}

function resolveRouters(network: string, dex?: string): Array<[string, Address]> | string {
  const routers = DEX_ROUTERS[network]
  if (!routers) return `No DEXes are configured for ${network}. Networks with DEXes: ${Object.keys(DEX_ROUTERS).join(", ")}.`
  if (!dex) return Object.entries(routers)
  const router = routers[dex.toLowerCase()]
  if (!router) return `No DEX named "${dex}" on ${network}. Available: ${Object.keys(routers).join(", ")}.`
  return [[dex.toLowerCase(), router]]
}

export function registerSwapTools(server: McpServer) {
  // Get swap quote
  server.tool(
    "get_swap_quote",
    "Get a swap quote for exchanging tokens. Returns expected output amount and price impact.",
    {
      tokenIn: z.string().describe("Address of the token to sell"),
      tokenOut: z.string().describe("Address of the token to buy"),
      amountIn: z.string().describe("Amount of input token (in wei/smallest unit)"),
      network: defaultNetworkParam,
      dex: z.string().optional().describe("Specific DEX to use (e.g., 'uniswap', 'pancakeswap'). If not specified, finds best route.")
    },
    async ({ tokenIn, tokenOut, amountIn, network, dex }) => {
      try {
        const client = getPublicClient(network)
        const chainId = await client.getChainId()
        
        // Get available routers for this network
        const networkRouters = DEX_ROUTERS[network] || DEX_ROUTERS.ethereum
        const routerAddress = dex ? networkRouters[dex.toLowerCase()] : Object.values(networkRouters)[0]
        
        if (!routerAddress) {
          return mcpToolRes.error(new Error(`No router found for ${dex || 'default'} on ${network}`), "getting swap quote")
        }

        // Get quote from router
        const path = [tokenIn as Address, tokenOut as Address]
        
        const { percent, fullAmountOut } = await measurePriceImpact(client, routerAddress, path, BigInt(amountIn))

        return mcpToolRes.success({
          tokenIn,
          tokenOut,
          amountIn,
          amountOut: fullAmountOut.toString(),
          router: routerAddress,
          dex: dex || "default",
          network,
          chainId,
          priceImpact: percent === null ? null : `${percent}%`,
          ...(percent === null ? { priceImpactNote: "Trade too small to measure price impact (under 1000 units of the input token)." } : {}),
          path
        })
      } catch (error) {
        return mcpToolRes.error(error, "getting swap quote")
      }
    }
  )

  // Execute swap
  server.tool(
    "execute_swap",
    "Execute a token swap on a DEX",
    {
      tokenIn: z.string().describe("Address of the token to sell"),
      tokenOut: z.string().describe("Address of the token to buy"),
      amountIn: z.string().describe("Amount of input token (in wei/smallest unit)"),
      minAmountOut: z.string().describe("Minimum amount of output token to receive (slippage protection)"),
      network: defaultNetworkParam,
      privateKey: privateKeyParam,
      dex: z.string().optional().describe("Specific DEX to use"),
      deadline: z.number().optional().describe("Transaction deadline in seconds from now (default: 1200 = 20 minutes)")
    },
    async ({ tokenIn, tokenOut, amountIn, minAmountOut, network, privateKey, dex, deadline }) => {
      try {
        const walletClient = getWalletClient(privateKey as Hex, network)
        const publicClient = getPublicClient(network)
        const account = privateKeyToAccount(privateKey as Hex)
        
        const networkRouters = DEX_ROUTERS[network] || DEX_ROUTERS.ethereum
        const routerAddress = dex ? networkRouters[dex.toLowerCase()] : Object.values(networkRouters)[0]
        
        if (!routerAddress) {
          return mcpToolRes.error(new Error(`No router found for ${dex || 'default'} on ${network}`), "executing swap")
        }

        const path = [tokenIn as Address, tokenOut as Address]
        const txDeadline = BigInt(Math.floor(Date.now() / 1000) + (deadline || 1200))

        // Check and set approval if needed
        const allowance = await publicClient.readContract({
          address: tokenIn as Address,
          abi: ERC20_ABI,
          functionName: "allowance",
          args: [account.address, routerAddress]
        })

        if (allowance < BigInt(amountIn)) {
          // Approve router to spend tokens
          const approveHash = await walletClient.writeContract({
            chain: walletClient.chain,
            address: tokenIn as Address,
            abi: ERC20_ABI,
            functionName: "approve",
            args: [routerAddress, BigInt(amountIn)],
            account
          })
          await publicClient.waitForTransactionReceipt({ hash: approveHash })
        }

        // Execute swap
        const hash = await walletClient.writeContract({
          chain: walletClient.chain,
          address: routerAddress,
          abi: UNISWAP_V2_ROUTER_ABI,
          functionName: "swapExactTokensForTokens",
          args: [
            BigInt(amountIn),
            BigInt(minAmountOut),
            path,
            account.address,
            txDeadline
          ],
          account
        })

        const receipt = await publicClient.waitForTransactionReceipt({ hash })

        return mcpToolRes.success({
          success: true,
          transactionHash: hash,
          blockNumber: receipt.blockNumber.toString(),
          gasUsed: receipt.gasUsed.toString(),
          tokenIn,
          tokenOut,
          amountIn,
          minAmountOut,
          router: routerAddress
        })
      } catch (error) {
        return mcpToolRes.error(error, "executing swap")
      }
    }
  )

  // Get best swap route
  server.tool(
    "get_best_route",
    "Find the optimal swap route across multiple DEXs for the best price",
    {
      tokenIn: z.string().describe("Address of the token to sell"),
      tokenOut: z.string().describe("Address of the token to buy"),
      amountIn: z.string().describe("Amount of input token (in wei/smallest unit)"),
      network: defaultNetworkParam
    },
    async ({ tokenIn, tokenOut, amountIn, network }) => {
      try {
        const client = getPublicClient(network)
        const networkRouters = DEX_ROUTERS[network] || DEX_ROUTERS.ethereum
        
        const quotes: Array<{ dex: string; amountOut: string; router: Address }> = []
        const path = [tokenIn as Address, tokenOut as Address]

        // Get quotes from all available DEXs
        for (const [dexName, routerAddress] of Object.entries(networkRouters)) {
          try {
            const amounts = await client.readContract({
              address: routerAddress,
              abi: UNISWAP_V2_ROUTER_ABI,
              functionName: "getAmountsOut",
              args: [BigInt(amountIn), path]
            })
            
            quotes.push({
              dex: dexName,
              amountOut: amounts[amounts.length - 1].toString(),
              router: routerAddress
            })
          } catch {
            // DEX doesn't have this pair, skip
          }
        }

        // Sort by best output
        quotes.sort((a, b) => BigInt(b.amountOut) > BigInt(a.amountOut) ? 1 : -1)

        const bestRoute = quotes[0]

        return mcpToolRes.success({
          tokenIn,
          tokenOut,
          amountIn,
          bestRoute,
          allQuotes: quotes,
          network
        })
      } catch (error) {
        return mcpToolRes.error(error, "finding best route")
      }
    }
  )

  // Get DEX liquidity
  server.tool(
    "get_dex_liquidity",
    "Read the on-chain reserves of a token pair from Uniswap V2 style DEXes (router factory, then pair contract). Returns each token's reserve, the LP token supply and the pool price. Without dex, every configured DEX on the network is queried.",
    {
      tokenA: z.string().describe("First token address"),
      tokenB: z.string().describe("Second token address"),
      network: defaultNetworkParam,
      dex: z.string().optional().describe("DEX to query (see get_supported_dexs). Defaults to all DEXes on the network.")
    },
    async ({ tokenA, tokenB, network, dex }) => {
      try {
        if (!isAddress(tokenA) || !isAddress(tokenB)) {
          return mcpToolRes.error(new Error("tokenA and tokenB must be token contract addresses"), "getting DEX liquidity")
        }
        const a = getAddress(tokenA)
        const b = getAddress(tokenB)
        if (a === b) return mcpToolRes.error(new Error("tokenA and tokenB must be different tokens"), "getting DEX liquidity")
        const routers = resolveRouters(network, dex)
        if (typeof routers === "string") return mcpToolRes.error(new Error(routers), "getting DEX liquidity")

        const client = getPublicClient(network)
        const describeToken = async (address: Address) => {
          const decimals = await client.readContract({ address, abi: ERC20_METADATA_ABI, functionName: "decimals" })
          // Some tokens return bytes32 for symbol(); the symbol is informational only.
          const symbol = await client.readContract({ address, abi: ERC20_METADATA_ABI, functionName: "symbol" }).catch(() => null)
          return { address, symbol, decimals }
        }
        const [metaA, metaB] = await Promise.all([describeToken(a), describeToken(b)])

        const pools: Array<Record<string, unknown>> = []
        const unavailable: Array<{ dex: string; reason: string }> = []
        for (const [dexName, router] of routers) {
          try {
            const factory = await client.readContract({ address: router, abi: UNISWAP_V2_ROUTER_ABI, functionName: "factory" })
            const pair = await client.readContract({ address: factory, abi: V2_FACTORY_ABI, functionName: "getPair", args: [a, b] })
            if (pair === ZERO_ADDRESS) {
              unavailable.push({ dex: dexName, reason: "no pair exists for these tokens" })
              continue
            }
            const [token0, [reserve0, reserve1, blockTimestampLast], lpTotalSupply] = await Promise.all([
              client.readContract({ address: pair, abi: V2_PAIR_ABI, functionName: "token0" }),
              client.readContract({ address: pair, abi: V2_PAIR_ABI, functionName: "getReserves" }),
              client.readContract({ address: pair, abi: V2_PAIR_ABI, functionName: "totalSupply" })
            ])
            const [reserveA, reserveB] = getAddress(token0) === a ? [reserve0, reserve1] : [reserve1, reserve0]
            // Price of one tokenA in tokenB, from the reserves: (reserveB / 10^decB) / (reserveA / 10^decA).
            const priceOfAInB =
              reserveA === 0n
                ? null
                : formatUnits((reserveB * 10n ** BigInt(metaA.decimals) * 10n ** 18n) / (reserveA * 10n ** BigInt(metaB.decimals)), 18)
            pools.push({
              dex: dexName,
              router,
              factory,
              pair,
              tokenA: { ...metaA, reserve: reserveA.toString(), reserveFormatted: formatUnits(reserveA, metaA.decimals) },
              tokenB: { ...metaB, reserve: reserveB.toString(), reserveFormatted: formatUnits(reserveB, metaB.decimals) },
              priceOfAInB,
              lpTotalSupply: lpTotalSupply.toString(),
              reservesUpdatedAt: new Date(blockTimestampLast * 1000).toISOString()
            })
          } catch (error) {
            unavailable.push({ dex: dexName, reason: `could not read a V2 pair: ${errorMessage(error).split("\n")[0]}` })
          }
        }

        if (pools.length === 0) {
          const detail = unavailable.map((u) => `${u.dex}: ${u.reason}`).join("; ")
          return mcpToolRes.error(
            new Error(`No pair found for ${a} and ${b} on ${network} (searched ${routers.map(([name]) => name).join(", ")}). ${detail}`),
            "getting DEX liquidity"
          )
        }
        return mcpToolRes.success({ network, tokenA: a, tokenB: b, pools, unavailable })
      } catch (error) {
        return mcpToolRes.error(error, "getting DEX liquidity")
      }
    }
  )

  // Calculate price impact
  server.tool(
    "get_price_impact",
    "Calculate the price impact for a given trade size",
    {
      tokenIn: z.string().describe("Address of the token to sell"),
      tokenOut: z.string().describe("Address of the token to buy"),
      amountIn: z.string().describe("Amount of input token (in wei)"),
      network: defaultNetworkParam
    },
    async ({ tokenIn, tokenOut, amountIn, network }) => {
      try {
        const client = getPublicClient(network)
        const networkRouters = DEX_ROUTERS[network] || DEX_ROUTERS.ethereum
        const routerAddress = Object.values(networkRouters)[0]
        const { percent, fullAmountOut } = await measurePriceImpact(
          client,
          routerAddress,
          [tokenIn as Address, tokenOut as Address],
          BigInt(amountIn)
        )
        if (percent === null) {
          return mcpToolRes.error(
            new Error("trade is too small to measure price impact (under 1000 units of the input token) or the pool quotes zero output"),
            "calculating price impact"
          )
        }
        const priceImpact = Number(percent)

        return mcpToolRes.success({
          tokenIn,
          tokenOut,
          amountIn,
          expectedOutput: fullAmountOut.toString(),
          priceImpact: `${percent}%`,
          priceImpactRaw: priceImpact,
          warning: priceImpact > 5 ? "HIGH PRICE IMPACT - Consider smaller trade" : null
        })
      } catch (error) {
        return mcpToolRes.error(error, "calculating price impact")
      }
    }
  )

  // Get supported DEXs
  server.tool(
    "get_supported_dexs",
    "List all supported DEXs on a specific network",
    {
      network: defaultNetworkParam
    },
    async ({ network }) => {
      try {
        const networkRouters = DEX_ROUTERS[network] || {}
        const dexList = Object.entries(networkRouters).map(([name, address]) => ({
          name,
          router: address
        }))

        return mcpToolRes.success({
          network,
          supportedDEXs: dexList,
          count: dexList.length
        })
      } catch (error) {
        return mcpToolRes.error(error, "getting supported DEXs")
      }
    }
  )
}
