import { parseAbi, parseGwei, type PublicClient } from "viem"
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest"

import { registerGasTools } from "../src/evm/modules/gas/tools.js"
import { connect, fakeNode } from "./helpers/fake-node.js"

const state = vi.hoisted(() => ({ client: undefined as unknown as PublicClient }))
vi.mock("@/evm/services/clients.js", () => ({ getPublicClient: () => state.client }))

const BNB_USD_FEED = "0x0567F2323251f0Aab15c8dFb1967E4e8A7D42aeE"
const feedAbi = parseAbi([
  "function latestRoundData() view returns (uint80 roundId, int256 answer, uint256 startedAt, uint256 updatedAt, uint80 answeredInRound)",
  "function decimals() view returns (uint8)"
])
const UPDATED_AT = 1_700_000_000n

function bsc(chainId: number, gasPrice: bigint) {
  return fakeNode({
    chainId,
    methods: { eth_gasPrice: () => `0x${gasPrice.toString(16)}` },
    contracts: {
      [BNB_USD_FEED]: {
        abi: feedAbi,
        // 600.00000000 USD per BNB, 8 decimals
        functions: { latestRoundData: () => [1n, 60_000_000_000n, UPDATED_AT, UPDATED_AT, 1n], decimals: () => 8 }
      }
    }
  }).client
}

let tools: Awaited<ReturnType<typeof connect>>
beforeAll(async () => {
  tools = await connect(registerGasTools)
})
afterAll(() => tools.close())

describe("calculate_tx_cost", () => {
  it("prices the cost in USD from the chain's Chainlink native feed", async () => {
    state.client = bsc(56, parseGwei("3"))
    const res = await tools.call("calculate_tx_cost", { network: "bsc", gasLimit: "21000" })
    expect(res.isError).toBe(false)
    // 21000 gas * 3 gwei = 0.000063 BNB, at 600 USD per BNB = 0.0378 USD
    expect(res.json.totalCost).toMatchObject({ wei: "63000000000000", native: "0.00006300", symbol: "BNB", usd: "0.037800" })
    expect(res.json.nativePriceUsd).toMatchObject({ pair: "BNB/USD", feed: BNB_USD_FEED, price: "600", updatedAt: new Date(Number(UPDATED_AT) * 1000).toISOString() })
  })

  it("uses the gas price the caller gives", async () => {
    state.client = bsc(56, parseGwei("3"))
    const res = await tools.call("calculate_tx_cost", { network: "bsc", gasLimit: "100000", gasPriceGwei: "10" })
    expect(res.json.totalCost.usd).toBe("0.600000")
  })

  it("returns usd null with the reason when the network has no Chainlink feed", async () => {
    state.client = bsc(204, parseGwei("1"))
    const res = await tools.call("calculate_tx_cost", { network: "opbnb", gasLimit: "21000" })
    expect(res.json.totalCost.usd).toBeNull()
    expect(res.json.nativePriceUsd).toBeNull()
    expect(res.json.usdNote).toMatch(/No Chainlink BNB\/USD feed/)
  })
})

describe("get_standard_gas_limits", () => {
  it("lists only operations the server has a number for", async () => {
    const res = await tools.call("get_standard_gas_limits", {})
    const ops = res.json.limits.map((l: { operation: string }) => l.operation)
    expect(ops).toContain("transfer")
    expect(ops).not.toContain("bridge")
  })
})
