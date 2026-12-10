import { parseAbi, padHex, type Address, type PublicClient } from "viem"
import { bsc } from "viem/chains"
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest"

import { registerSecurityTools } from "../src/evm/modules/security/tools.js"
import { connect, fakeNode, type FakeContract } from "./helpers/fake-node.js"

const state = vi.hoisted(() => ({ client: undefined as unknown as PublicClient }))
vi.mock("@/evm/services/clients.js", () => ({ getPublicClient: () => state.client }))

const WALLET = "0x1111111111111111111111111111111111111111"
const CONTRACT = "0x2222222222222222222222222222222222222222"
const IMPLEMENTATION: Address = "0x3333333333333333333333333333333333333333"
const PANCAKE_V2 = "0x10ED43C718714eb63d5aA57B78B54704E256024E"
const PANCAKE_V3 = "0x13f4EA83D0bd40E75C8222255bc855a974568Dd4"
const ERC1967_IMPLEMENTATION_SLOT = "0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc"
const UNLIMITED = 2n ** 256n - 1n

type Account = { code?: string; balance?: bigint; nonce?: number; storage?: Record<string, string> }

function node(accounts: Record<string, Account>, contracts: Record<string, FakeContract> = {}) {
  const account = (params: unknown) => accounts[String((params as string[])[0]).toLowerCase()] ?? {}
  return fakeNode({
    chain: bsc,
    chainId: 56,
    contracts,
    methods: {
      eth_getCode: (p) => account(p).code ?? "0x",
      eth_getBalance: (p) => `0x${(account(p).balance ?? 0n).toString(16)}`,
      eth_getTransactionCount: (p) => `0x${(account(p).nonce ?? 0).toString(16)}`,
      eth_getStorageAt: (p) => account(p).storage?.[(p as string[])[1]] ?? padHex("0x00", { size: 32 })
    }
  }).client
}

let tools: Awaited<ReturnType<typeof connect>>
beforeAll(async () => {
  tools = await connect(registerSecurityTools)
})
afterAll(() => tools.close())

describe("check_address_type", () => {
  it("reports contract or EOA with the code size in bytes and no scam verdict", async () => {
    state.client = node({
      [WALLET]: { balance: 5n, nonce: 7 },
      [CONTRACT]: { code: `0x${"60".repeat(100)}`, nonce: 1 }
    })
    const eoa = await tools.call("check_address_type", { network: "bsc", address: WALLET })
    expect(eoa.json).toMatchObject({ type: "eoa", balance: "5", nonce: 7, codeSize: 0 })
    const contract = await tools.call("check_address_type", { network: "bsc", address: CONTRACT })
    expect(contract.json).toMatchObject({ type: "contract", codeSize: 100 })
    // The tool read from a scam list that was always empty, so it could only
    // ever say "not a known scam". It must not claim a verdict it cannot give.
    expect(eoa.json).not.toHaveProperty("isKnownScam")
    expect(contract.json).not.toHaveProperty("isKnownScam")
  })
})

describe("check_contract_bytecode", () => {
  it("reads an EIP-1167 clone's target out of the bytecode", async () => {
    const code = `0x363d3d373d3d3d363d73${IMPLEMENTATION.slice(2)}5af43d82803e903d91602b57fd5bf3`
    state.client = node({ [CONTRACT]: { code } })
    const res = await tools.call("check_contract_bytecode", { network: "bsc", contractAddress: CONTRACT })
    expect(res.json).toMatchObject({ isContract: true, isProxy: true, proxyType: "EIP-1167 minimal proxy", implementation: IMPLEMENTATION.toLowerCase() })
    expect(res.json.codeSize).toBe((code.length - 2) / 2)
  })

  it("reads an ERC-1967 proxy's implementation from its storage slot", async () => {
    state.client = node({
      [CONTRACT]: {
        code: `0x${"60".repeat(40)}`,
        storage: { [ERC1967_IMPLEMENTATION_SLOT]: padHex(IMPLEMENTATION, { size: 32 }) }
      }
    })
    const res = await tools.call("check_contract_bytecode", { network: "bsc", contractAddress: CONTRACT })
    expect(res.json).toMatchObject({ isProxy: true, proxyType: "ERC-1967 proxy", implementation: IMPLEMENTATION })
  })

  it("does not call a plain contract a proxy, and links the chain's own explorer", async () => {
    state.client = node({ [CONTRACT]: { code: `0x${"60".repeat(40)}` } })
    const res = await tools.call("check_contract_bytecode", { network: "bsc", contractAddress: CONTRACT })
    expect(res.json.isProxy).toBe(false)
    expect(res.json.implementation).toBeNull()
    expect(res.json.explorerUrl).toBe(`https://bscscan.com/address/${CONTRACT}#code`)
  })
})

describe("check_approval_risks", () => {
  const token = (allowance: (owner: unknown, spender: unknown) => bigint): FakeContract => ({
    abi: parseAbi(["function allowance(address,address) view returns (uint256)"]),
    functions: { allowance }
  })
  const TOKEN = "0x55d398326f99059fF775485246999027B3197955"

  it("lists unlimited and limited approvals to the known spenders", async () => {
    state.client = node({}, {
      [TOKEN]: token((_o, spender) => (String(spender).toLowerCase() === PANCAKE_V2.toLowerCase() ? UNLIMITED : String(spender).toLowerCase() === PANCAKE_V3.toLowerCase() ? 5n : 0n))
    })
    const res = await tools.call("check_approval_risks", { network: "bsc", walletAddress: WALLET, tokenAddresses: [TOKEN] })
    expect(res.json.approvals).toEqual([
      { token: TOKEN, spender: PANCAKE_V2, spenderName: "PancakeSwap V2", allowance: UNLIMITED.toString(), risk: "unlimited" },
      { token: TOKEN, spender: PANCAKE_V3, spenderName: "PancakeSwap V3", allowance: "5", risk: "limited" }
    ])
    expect(res.json.unreadable).toEqual([])
  })

  it("does not report a clean wallet when the allowance reads failed", async () => {
    state.client = node({}, {})
    const res = await tools.call("check_approval_risks", { network: "bsc", walletAddress: WALLET, tokenAddresses: [TOKEN] })
    expect(res.json.approvals).toEqual([])
    expect(res.json.unreadable).toHaveLength(2)
    expect(res.json.recommendation).not.toMatch(/No concerning approvals/)
    expect(res.json.recommendation).toMatch(/could not be read/)
  })
})
