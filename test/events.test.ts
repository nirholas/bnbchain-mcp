import { createPublicClient, custom, keccak256, toHex } from "viem"
import { describe, expect, it } from "vitest"

import { getLogsByTopics } from "../src/evm/modules/events/tools.js"

const TRANSFER_TOPIC = keccak256(toHex("Transfer(address,address,uint256)"))
const TOKEN = "0x55d398326f99059fF775485246999027B3197955"

describe("getLogsByTopics", () => {
  it("sends the topic filter to the node and formats the returned logs", async () => {
    const requests: Array<{ method: string; params: unknown }> = []
    const client = createPublicClient({
      transport: custom({
        async request({ method, params }) {
          requests.push({ method, params })
          return [
            {
              address: TOKEN.toLowerCase(),
              blockHash: `0x${"11".repeat(32)}`,
              blockNumber: "0x10",
              data: "0x",
              logIndex: "0x2",
              removed: false,
              topics: [TRANSFER_TOPIC],
              transactionHash: `0x${"22".repeat(32)}`,
              transactionIndex: "0x1"
            }
          ]
        }
      })
    })

    const logs = await getLogsByTopics(client, {
      address: TOKEN,
      fromBlock: 16n,
      toBlock: 32n,
      topics: [TRANSFER_TOPIC, null, null]
    })

    expect(requests).toHaveLength(1)
    expect(requests[0].method).toBe("eth_getLogs")
    expect(requests[0].params).toEqual([
      {
        address: TOKEN,
        fromBlock: "0x10",
        toBlock: "0x20",
        topics: [TRANSFER_TOPIC, null, null]
      }
    ])
    expect(logs).toHaveLength(1)
    expect(logs[0].blockNumber).toBe(16n)
    expect(logs[0].logIndex).toBe(2)
    expect(logs[0].topics[0]).toBe(TRANSFER_TOPIC)
  })

  it("omits the topic filter when none is given", async () => {
    let sent: unknown
    const client = createPublicClient({
      transport: custom({
        async request({ params }) {
          sent = params
          return []
        }
      })
    })

    await getLogsByTopics(client, { address: TOKEN, fromBlock: 1n, toBlock: 2n })

    expect(sent).toEqual([{ address: TOKEN, fromBlock: "0x1", toBlock: "0x2" }])
  })
})
