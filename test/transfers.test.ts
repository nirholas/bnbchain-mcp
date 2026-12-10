import {
  createPublicClient,
  createWalletClient,
  custom,
  decodeFunctionData,
  getAddress,
  parseAbi,
  parseEther,
  parseTransaction,
  type Hex,
  type PublicClient,
  type WalletClient
} from "viem"
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts"
import { bsc } from "viem/chains"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { getERC20Balance, getNativeBalance } from "../src/evm/services/balance.js"
import { transferERC20, transferETH } from "../src/evm/services/transfer.js"
import { fakeNode } from "./helpers/fake-node.js"

// A throwaway key generated per run. It never holds funds and the transport
// below never leaves the process, so nothing is ever broadcast.
const KEY = generatePrivateKey()
const SENDER = privateKeyToAccount(KEY).address
const RECIPIENT = getAddress("0x00000000000000000000000000000000000000b1")
const TOKEN = getAddress("0x55d398326f99059fF775485246999027B3197955")

const erc20 = parseAbi([
  "function balanceOf(address) view returns (uint256)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function transfer(address to, uint256 amount) returns (bool)"
])

const state = vi.hoisted(() => ({
  publicClient: undefined as unknown as PublicClient,
  walletClient: undefined as unknown as WalletClient
}))
vi.mock("@/evm/services/clients.js", () => ({
  getPublicClient: () => state.publicClient,
  getWalletClient: () => state.walletClient
}))
vi.mock("../src/evm/services/clients.js", () => ({
  getPublicClient: () => state.publicClient,
  getWalletClient: () => state.walletClient
}))

const broadcast: Hex[] = []
const TX_HASH = `0x${"ab".repeat(32)}` as Hex

/** A signing wallet whose transport records the raw transaction instead of sending it. */
function recordingWallet(): WalletClient {
  return createWalletClient({
    account: privateKeyToAccount(KEY),
    chain: bsc,
    transport: custom({
      async request({ method, params }) {
        switch (method) {
          case "eth_chainId":
            return "0x38"
          case "eth_getTransactionCount":
            return "0x7"
          case "eth_estimateGas":
            return "0x30d40"
          case "eth_gasPrice":
            return "0x2faf080"
          case "eth_getBlockByNumber":
            return { number: "0x1", hash: TX_HASH, timestamp: "0x1", transactions: [] }
          case "eth_sendRawTransaction":
            broadcast.push((params as Hex[])[0])
            return TX_HASH
          default:
            throw new Error(`recording wallet does not serve ${method}`)
        }
      }
    })
  })
}

beforeEach(() => {
  broadcast.length = 0
  state.walletClient = recordingWallet()
  state.publicClient = fakeNode({
    chainId: 56,
    chain: bsc,
    methods: { eth_getBalance: () => `0x${parseEther("1.5").toString(16)}` },
    contracts: {
      [TOKEN]: {
        abi: erc20,
        functions: {
          balanceOf: () => 2_500_000_000_000_000_000n,
          symbol: () => "USDT",
          decimals: () => 18
        }
      }
    }
  }).client
})

describe("getNativeBalance", () => {
  it("reports the balance in BNB with the chain's native symbol", async () => {
    const res = await getNativeBalance(SENDER, "bsc")
    expect(res.raw).toBe(parseEther("1.5"))
    expect(res.formatted).toBe("1.5")
    expect(res.symbol).toBe("BNB")
    expect(res.decimals).toBe(18)
  })

  it("rejects a string that is neither an address nor an ENS name", async () => {
    await expect(getNativeBalance("not-an-address", "bsc")).rejects.toThrow()
  })
})

describe("getERC20Balance", () => {
  it("formats the raw balance with the token's own decimals", async () => {
    const res = await getERC20Balance(TOKEN, SENDER, "bsc")
    expect(res.raw).toBe(2_500_000_000_000_000_000n)
    expect(res.formatted).toBe("2.5")
    expect(res.symbol).toBe("USDT")
    expect(res.tokenAddress).toBe(TOKEN)
  })

  it("reverts when the address holds no contract", async () => {
    await expect(getERC20Balance(RECIPIENT, SENDER, "bsc")).rejects.toThrow()
  })
})

describe("transferETH", () => {
  it("signs a BNB transfer for the exact amount and recipient", async () => {
    const hash = await transferETH(KEY, RECIPIENT, "0.25", "bsc")
    expect(hash).toBe(TX_HASH)
    expect(broadcast).toHaveLength(1)
    const tx = parseTransaction(broadcast[0])
    expect(tx.to?.toLowerCase()).toBe(RECIPIENT.toLowerCase())
    expect(tx.value).toBe(parseEther("0.25"))
    expect(tx.chainId).toBe(56)
    expect(tx.nonce).toBe(7)
  })

  it("accepts a private key given without the 0x prefix", async () => {
    await transferETH(KEY.slice(2), RECIPIENT, "0.01", "bsc")
    expect(broadcast).toHaveLength(1)
  })

  it("refuses a malformed amount before anything is broadcast", async () => {
    await expect(transferETH(KEY, RECIPIENT, "lots", "bsc")).rejects.toThrow()
    expect(broadcast).toHaveLength(0)
  })
})

describe("transferERC20", () => {
  it("encodes transfer(to, amount) using the token's decimals", async () => {
    const res = await transferERC20(TOKEN, RECIPIENT, "1.5", KEY, "bsc")
    expect(res.txHash).toBe(TX_HASH)
    expect(res.token).toEqual({ symbol: "USDT", decimals: 18 })
    expect(res.amount.raw).toBe(1_500_000_000_000_000_000n)

    const tx = parseTransaction(broadcast[0])
    expect(tx.to?.toLowerCase()).toBe(TOKEN.toLowerCase())
    expect(tx.value ?? 0n).toBe(0n)
    const { functionName, args } = decodeFunctionData({ abi: erc20, data: tx.data as Hex })
    expect(functionName).toBe("transfer")
    expect((args?.[0] as string).toLowerCase()).toBe(RECIPIENT.toLowerCase())
    expect(args?.[1]).toBe(1_500_000_000_000_000_000n)
  })

  it("scales the amount for a token with fewer than 18 decimals", async () => {
    state.publicClient = fakeNode({
      chainId: 56,
      chain: bsc,
      contracts: {
        [TOKEN]: { abi: erc20, functions: { symbol: () => "USDC6", decimals: () => 6, balanceOf: () => 0n } }
      }
    }).client
    const res = await transferERC20(TOKEN, RECIPIENT, "2.5", KEY, "bsc")
    expect(res.amount.raw).toBe(2_500_000n)
    const { args } = decodeFunctionData({ abi: erc20, data: parseTransaction(broadcast[0]).data as Hex })
    expect(args?.[1]).toBe(2_500_000n)
  })

  it("broadcasts nothing when the token contract cannot be read", async () => {
    await expect(transferERC20(RECIPIENT, RECIPIENT, "1", KEY, "bsc")).rejects.toThrow()
    expect(broadcast).toHaveLength(0)
  })
})
