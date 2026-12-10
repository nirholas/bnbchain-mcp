import { parseAbi, type PublicClient } from "viem"
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest"

import { registerStakingTools } from "../src/evm/modules/staking/tools.js"
import { connect, fakeNode, type FakeContract } from "./helpers/fake-node.js"

const state = vi.hoisted(() => ({ client: undefined as unknown as PublicClient }))
vi.mock("@/evm/services/clients.js", () => ({ getPublicClient: () => state.client }))

const POOL = "0x4444444444444444444444444444444444444444"
const poolAbi = parseAbi(["function rewardRate() view returns (uint256)", "function totalSupply() view returns (uint256)"])
const pool = (functions: FakeContract["functions"]): FakeContract => ({ abi: poolAbi, functions })

let tools: Awaited<ReturnType<typeof connect>>
beforeAll(async () => {
  tools = await connect(registerStakingTools)
})
afterAll(() => tools.close())

describe("get_staking_protocols", () => {
  it("says there are no pre-configured protocols on a network that has none", async () => {
    state.client = fakeNode({ chainId: 204, contracts: {} }).client
    const res = await tools.call("get_staking_protocols", { network: "opbnb" })
    expect(res.json.protocols).toEqual([])
    expect(res.json.note).toBe("No pre-configured protocols for this network")
  })

  it("lists the configured protocols without the empty-network note", async () => {
    state.client = fakeNode({ chainId: 56, contracts: {} }).client
    const res = await tools.call("get_staking_protocols", { network: "bsc" })
    expect(res.json.protocols).toEqual([{ name: "PancakeSwap", address: "0x45c54210128a065de780C4B0Df3d16664f7f859e" }])
    expect(res.json.note).toMatch(/get_staking_position/)
  })
})

describe("get_staking_apr", () => {
  it("computes APR from the reward rate and total staked", async () => {
    // 1e12 wei per second against 1000 tokens (1e21) staked: 3.1536% a year.
    state.client = fakeNode({ contracts: { [POOL]: pool({ rewardRate: () => 10n ** 12n, totalSupply: () => 10n ** 21n }) } }).client
    const res = await tools.call("get_staking_apr", { network: "bsc", stakingContract: POOL })
    expect(res.json.estimatedAPR).toBe("3.15%")
  })

  it("returns null with the missing getter named when the contract does not expose it", async () => {
    state.client = fakeNode({ contracts: { [POOL]: pool({ totalSupply: () => 10n ** 21n }) } }).client
    const res = await tools.call("get_staking_apr", { network: "bsc", stakingContract: POOL })
    expect(res.isError).toBe(false)
    expect(res.json.estimatedAPR).toBeNull()
    expect(res.json.note).toMatch(/rewardRate\(\)/)
  })

  it("reports a pool with nothing staked as zero, not as unreadable", async () => {
    state.client = fakeNode({ contracts: { [POOL]: pool({ rewardRate: () => 5n, totalSupply: () => 0n }) } }).client
    const res = await tools.call("get_staking_apr", { network: "bsc", stakingContract: POOL })
    expect(res.json.estimatedAPR).toBe("0.00%")
    expect(res.json.note).toMatch(/nothing is staked/i)
  })
})
