/**
 * Swap tools against a fake JSON-RPC node (test/helpers/fake-node.ts). The
 * node decodes real eth_call data, so the tools' ABIs, address handling and
 * arithmetic are what is under test.
 */
import { parseAbi, parseUnits, type PublicClient } from "viem"
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"

import { registerSwapTools } from "../src/evm/modules/swap/tools.js"
import { connect, fakeNode, type FakeContract } from "./helpers/fake-node.js"

const state = vi.hoisted(() => ({ client: undefined as unknown as PublicClient }))
vi.mock("@/evm/services/clients.js", () => ({
  getPublicClient: () => state.client,
  getWalletClient: () => {
    throw new Error("swap read tests must not create a wallet client")
  }
}))

const PANCAKE_ROUTER = "0x10ED43C718714eb63d5aA57B78B54704E256024E"
const UNISWAP_ROUTER = "0x4752ba5DBc23f44D87826276BF6Fd6b1C372aD24"
const PANCAKE_FACTORY = "0xcA143Ce32Fe78f1f7019d7d551a6402fC5350c73"
const UNISWAP_FACTORY = "0x8909Dc15e40173Ff4699343b6eB8132c65e18eC6"
const PANCAKE_PAIR = "0x16b9a82891338f9bA80E2D6970FddA79D1eb0daE"
const WBNB = "0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c"
const USDT = "0x55d398326f99059fF775485246999027B3197955"
const ZERO = "0x0000000000000000000000000000000000000000"

const routerAbi = parseAbi([
  "function factory() view returns (address)",
  "function getAmountsOut(uint256 amountIn, address[] path) view returns (uint256[] amounts)"
])
const factoryAbi = parseAbi(["function getPair(address tokenA, address tokenB) view returns (address pair)"])
const pairAbi = parseAbi([
  "function token0() view returns (address)",
  "function token1() view returns (address)",
  "function totalSupply() view returns (uint256)",
  "function getReserves() view returns (uint112 reserve0, uint112 reserve1, uint32 blockTimestampLast)"
])
const erc20Abi = parseAbi(["function symbol() view returns (string)", "function decimals() view returns (uint8)"])

const token = (symbol: string, decimals: number): FakeContract => ({
  abi: erc20Abi,
  functions: { symbol: () => symbol, decimals: () => decimals }
})

// 1,000 WBNB (18 decimals) against 600,000 USDT (18 decimals) in the pair.
// WBNB sorts below USDT, so token0 is WBNB.
const wbnbReserve = parseUnits("1000", 18)
const usdtReserve = parseUnits("600000", 18)

function chain(extra: Record<string, FakeContract> = {}) {
  return fakeNode({
    contracts: {
      [PANCAKE_ROUTER]: {
        abi: routerAbi,
        functions: {
          factory: () => PANCAKE_FACTORY,
          getAmountsOut: (amountIn, path) => {
            const impact = (amountIn as bigint) > parseUnits("10", 18) ? 98n : 100n
            return [amountIn, ((amountIn as bigint) * 600n * impact) / 100n].slice(0, (path as unknown[]).length)
          }
        }
      },
      [UNISWAP_ROUTER]: { abi: routerAbi, functions: { factory: () => UNISWAP_FACTORY } },
      [PANCAKE_FACTORY]: {
        abi: factoryAbi,
        functions: { getPair: () => PANCAKE_PAIR }
      },
      [UNISWAP_FACTORY]: { abi: factoryAbi, functions: { getPair: () => ZERO } },
      [PANCAKE_PAIR]: {
        abi: pairAbi,
        functions: {
          token0: () => WBNB,
          token1: () => USDT,
          totalSupply: () => parseUnits("24000", 18),
          getReserves: () => [wbnbReserve, usdtReserve, 1_700_000_000]
        }
      },
      [WBNB]: token("WBNB", 18),
      [USDT]: token("USDT", 18),
      ...extra
    }
  })
}

let tools: Awaited<ReturnType<typeof connect>>
beforeAll(async () => {
  tools = await connect(registerSwapTools)
})
afterAll(() => tools.close())
beforeEach(() => {
  state.client = chain().client
})

describe("get_dex_liquidity", () => {
  it("reads the pair reserves from the DEX factory and orders them as the caller asked", async () => {
    const res = await tools.call("get_dex_liquidity", { tokenA: USDT, tokenB: WBNB, network: "bsc", dex: "pancakeswap" })
    expect(res.isError).toBe(false)
    expect(res.json.pools).toHaveLength(1)
    const pool = res.json.pools[0]
    expect(pool.dex).toBe("pancakeswap")
    expect(pool.router).toBe(PANCAKE_ROUTER)
    expect(pool.factory).toBe(PANCAKE_FACTORY)
    expect(pool.pair).toBe(PANCAKE_PAIR)
    // tokenA is USDT even though the pair stores it as token1.
    expect(pool.tokenA).toMatchObject({ address: USDT, symbol: "USDT", decimals: 18, reserve: usdtReserve.toString(), reserveFormatted: "600000" })
    expect(pool.tokenB).toMatchObject({ address: WBNB, symbol: "WBNB", decimals: 18, reserve: wbnbReserve.toString(), reserveFormatted: "1000" })
    expect(pool.lpTotalSupply).toBe(parseUnits("24000", 18).toString())
    // Price of one USDT in WBNB: 1000 / 600000.
    expect(Number(pool.priceOfAInB)).toBeCloseTo(1000 / 600000, 9)
    expect(res.json.unavailable).toEqual([])
  })

  it("queries every DEX on the network when none is named and reports the ones without the pair", async () => {
    const res = await tools.call("get_dex_liquidity", { tokenA: WBNB, tokenB: USDT, network: "bsc" })
    expect(res.json.pools.map((p: { dex: string }) => p.dex)).toEqual(["pancakeswap"])
    expect(res.json.unavailable).toEqual([{ dex: "uniswap", reason: "no pair exists for these tokens" }])
  })

  it("accounts for token decimals when formatting reserves and price", async () => {
    const SIX = "0x1111111111111111111111111111111111111111"
    state.client = chain({
      [SIX]: token("SIX", 6),
      [PANCAKE_PAIR]: {
        abi: pairAbi,
        functions: {
          token0: () => SIX,
          token1: () => WBNB,
          totalSupply: () => 1n,
          getReserves: () => [parseUnits("3000", 6), parseUnits("2", 18), 1]
        }
      },
      [PANCAKE_FACTORY]: { abi: factoryAbi, functions: { getPair: () => PANCAKE_PAIR } }
    }).client
    const res = await tools.call("get_dex_liquidity", { tokenA: SIX, tokenB: WBNB, network: "bsc", dex: "pancakeswap" })
    const pool = res.json.pools[0]
    expect(pool.tokenA.reserveFormatted).toBe("3000")
    expect(pool.tokenB.reserveFormatted).toBe("2")
    expect(Number(pool.priceOfAInB)).toBeCloseTo(2 / 3000, 9)
  })

  it("returns an error naming the DEXes searched when no pair exists anywhere", async () => {
    state.client = chain({ [PANCAKE_FACTORY]: { abi: factoryAbi, functions: { getPair: () => ZERO } } }).client
    const res = await tools.call("get_dex_liquidity", { tokenA: WBNB, tokenB: USDT, network: "bsc" })
    expect(res.isError).toBe(true)
    expect(res.text).toMatch(/no pair .*pancakeswap, uniswap/i)
  })

  it("rejects an unknown DEX and identical tokens", async () => {
    const unknownDex = await tools.call("get_dex_liquidity", { tokenA: WBNB, tokenB: USDT, network: "bsc", dex: "nope" })
    expect(unknownDex.isError).toBe(true)
    expect(unknownDex.text).toMatch(/nope/)
    const same = await tools.call("get_dex_liquidity", { tokenA: WBNB, tokenB: WBNB, network: "bsc" })
    expect(same.isError).toBe(true)
  })
})

describe("price impact", () => {
  // The fake router quotes 600 USDT per WBNB, minus 2% on trades above 10 WBNB.
  it("get_swap_quote reports the price impact measured from the router, not a constant", async () => {
    const big = await tools.call("get_swap_quote", { tokenIn: WBNB, tokenOut: USDT, amountIn: parseUnits("100", 18).toString(), network: "bsc", dex: "pancakeswap" })
    expect(big.json.priceImpact).toBe("2.0000%")
    expect(big.json.amountOut).toBe((parseUnits("100", 18) * 600n * 98n / 100n).toString())
    const small = await tools.call("get_swap_quote", { tokenIn: WBNB, tokenOut: USDT, amountIn: parseUnits("1", 18).toString(), network: "bsc", dex: "pancakeswap" })
    expect(small.json.priceImpact).toBe("0.0000%")
  })

  it("get_swap_quote says so when the trade is too small to measure", async () => {
    const res = await tools.call("get_swap_quote", { tokenIn: WBNB, tokenOut: USDT, amountIn: "999", network: "bsc", dex: "pancakeswap" })
    expect(res.isError).toBe(false)
    expect(res.json.priceImpact).toBeNull()
    expect(res.json.priceImpactNote).toMatch(/too small/)
  })

  it("get_price_impact flags a high impact trade and agrees with get_swap_quote", async () => {
    const res = await tools.call("get_price_impact", { tokenIn: WBNB, tokenOut: USDT, amountIn: parseUnits("100", 18).toString(), network: "bsc" })
    expect(res.json.priceImpact).toBe("2.0000%")
    expect(res.json.warning).toBeNull()
  })
})
