/**
 * A failed tool call must be flagged isError so a client can tell it from a
 * result. Before, errors came back as ordinary text that began with "Error".
 */
import type { PublicClient } from "viem"
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest"

import { registerSwapTools } from "../src/evm/modules/swap/tools.js"
import { connect, fakeNode } from "./helpers/fake-node.js"

const state = vi.hoisted(() => ({ client: undefined as unknown as PublicClient }))
vi.mock("@/evm/services/clients.js", () => ({
  getPublicClient: () => state.client,
  getWalletClient: () => {
    throw new Error("no wallet in this test")
  }
}))

const WBNB = "0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c"
const USDT = "0x55d398326f99059fF775485246999027B3197955"

let tools: Awaited<ReturnType<typeof connect>>
beforeAll(async () => {
  tools = await connect(registerSwapTools)
})
afterAll(() => tools.close())

describe("tool errors", () => {
  it("flags a failed call with isError and keeps the message readable", async () => {
    state.client = fakeNode({ contracts: {} }).client
    const res = await tools.call("get_swap_quote", { tokenIn: WBNB, tokenOut: USDT, amountIn: "1000", network: "bsc" })
    expect(res.isError).toBe(true)
    expect(res.text).toMatch(/^Error getting swap quote:/)
  })

  it("does not flag a successful call", async () => {
    const res = await tools.call("get_supported_dexs", { network: "bsc" })
    expect(res.isError).toBe(false)
  })
})
