import type { PublicClient } from "viem"
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest"

import { registerLendingTools } from "../src/evm/modules/lending/tools.js"
import { connect, fakeNode } from "./helpers/fake-node.js"

const state = vi.hoisted(() => ({ client: undefined as unknown as PublicClient }))
vi.mock("@/evm/services/clients.js", () => ({ getPublicClient: () => state.client }))

let tools: Awaited<ReturnType<typeof connect>>
beforeAll(async () => {
  tools = await connect(registerLendingTools)
})
afterAll(() => tools.close())

describe("get_lending_rates", () => {
  it("tells the caller an Aave market needs an asset address instead of a generic failure", async () => {
    state.client = fakeNode({ chainId: 1, contracts: {} }).client
    const res = await tools.call("get_lending_rates", { network: "ethereum", protocol: "Aave V3" })
    expect(res.isError).toBe(true)
    expect(res.text).toMatch(/asset/)
  })
})
