import { describe, expect, it } from "vitest"

import {
  DEFAULT_CHAIN_ID,
  chainMap,
  getChain,
  getRpcUrl,
  getSupportedNetworks,
  networkNameMap,
  resolveChainId,
  rpcUrlMap
} from "../src/evm/chains.js"

describe("network resolution", () => {
  it.each([
    ["bsc", 56],
    ["BSC", 56],
    ["binance", 56],
    ["bsc-testnet", 97],
    ["opbnb", 204],
    ["opbnb-testnet", 5611],
    ["56", 56]
  ])("resolves %s to chain id %i", (name, id) => {
    expect(resolveChainId(name)).toBe(id)
  })

  it("passes a numeric chain id through untouched", () => {
    expect(resolveChainId(204)).toBe(204)
  })

  it("falls back to Ethereum for a name it does not know", () => {
    expect(resolveChainId("not-a-network")).toBe(DEFAULT_CHAIN_ID)
  })

  it("rejects an unknown network name instead of silently using mainnet", () => {
    expect(() => getChain("not-a-network")).toThrow(/Unsupported network: not-a-network/)
  })
})

describe("BNB Chain family configuration", () => {
  it.each([
    [56, "BNB"],
    [97, "tBNB"],
    [204, "BNB"],
    [5611, "tBNB"]
  ])("chain %i maps to a chain with its own id and %s as native currency", (id, symbol) => {
    const chain = getChain(id)
    expect(chain.id).toBe(id)
    expect(chain.nativeCurrency.symbol).toBe(symbol)
    expect(chain.nativeCurrency.decimals).toBe(18)
  })

  it("returns the same chain whether addressed by name or by id", () => {
    expect(getChain("opbnb")).toBe(getChain(204))
    expect(getChain("bsc")).toBe(getChain(56))
  })

  it("serves BSC and opBNB from their own RPC endpoints", () => {
    expect(getRpcUrl("bsc")).toBe("https://bsc-dataseed.binance.org")
    expect(getRpcUrl(204)).toBe("https://opbnb-mainnet-rpc.bnbchain.org")
    expect(getRpcUrl("opbnb-testnet")).toBe("https://opbnb-testnet-rpc.bnbchain.org")
  })
})

describe("configuration tables agree with each other", () => {
  it("every named network points at a chain that has an RPC URL", () => {
    for (const [name, id] of Object.entries(networkNameMap)) {
      expect(chainMap[id], `${name} -> ${id} missing from chainMap`).toBeDefined()
      expect(rpcUrlMap[id], `${name} -> ${id} missing from rpcUrlMap`).toBeDefined()
    }
  })

  it("every chain in chainMap is keyed by its own id", () => {
    for (const [key, chain] of Object.entries(chainMap)) expect(chain.id).toBe(Number(key))
  })

  it("lists supported networks sorted and without two-letter aliases", () => {
    const names = getSupportedNetworks()
    expect(names).toEqual([...names].sort())
    expect(names).toContain("opbnb")
    expect(names).not.toContain("op")
  })
})
