import { keccak256, parseAbi, toBytes, type PublicClient } from "viem"
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest"

import { registerDomainsTools } from "../src/evm/modules/domains/tools.js"
import { connect, fakeNode } from "./helpers/fake-node.js"

const state = vi.hoisted(() => ({ client: undefined as unknown as PublicClient }))
vi.mock("@/evm/services/clients.js", () => ({ getPublicClient: () => state.client }))

const REGISTRAR = "0x57f1887a8BF19b14fC0dF6Fd9B2acc9Af147eA85"
const registrarAbi = parseAbi([
  "function available(uint256 id) view returns (bool)",
  "function nameExpires(uint256 id) view returns (uint256)"
])
const id = (label: string) => BigInt(keccak256(toBytes(label)))
const EXPIRY = 2_000_000_000n

function registrar(taken: string[]) {
  const takenIds = new Set(taken.map(id))
  return fakeNode({
    chainId: 1,
    contracts: {
      [REGISTRAR]: {
        abi: registrarAbi,
        functions: {
          available: (tokenId) => !takenIds.has(tokenId as bigint),
          nameExpires: (tokenId) => (takenIds.has(tokenId as bigint) ? EXPIRY : 0n)
        }
      }
    }
  }).client
}

let tools: Awaited<ReturnType<typeof connect>>
beforeAll(async () => {
  tools = await connect(registerDomainsTools)
})
afterAll(() => tools.close())

describe("check_ens_availability", () => {
  it("asks the .eth registrar, so a taken name without an address record is not reported available", async () => {
    state.client = registrar(["vitalik"])
    const taken = await tools.call("check_ens_availability", { name: "vitalik" })
    expect(taken.json).toMatchObject({ name: "vitalik.eth", available: false, expiresAt: new Date(Number(EXPIRY) * 1000).toISOString() })
    const free = await tools.call("check_ens_availability", { name: "vitalik-fan-club.eth" })
    expect(free.json).toMatchObject({ name: "vitalik-fan-club.eth", available: true, expiresAt: null })
  })

  it("reports an RPC failure as an error, never as an available name", async () => {
    state.client = fakeNode({ chainId: 1, contracts: {} }).client
    const res = await tools.call("check_ens_availability", { name: "somename" })
    expect(res.isError).toBe(true)
    expect(res.text).toMatch(/^Error checking ENS availability/)
  })

  it("rejects subnames and names too short to register", async () => {
    state.client = registrar([])
    const sub = await tools.call("check_ens_availability", { name: "wallet.vitalik.eth" })
    expect(sub.isError).toBe(true)
    const short = await tools.call("check_ens_availability", { name: "ab" })
    expect(short.json).toMatchObject({ available: false })
    expect(short.json.reason).toMatch(/3 characters/)
  })
})
