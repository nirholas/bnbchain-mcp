/**
 * A JSON-RPC node that exists only at the transport boundary. Tests describe
 * contracts as ABI plus per-function implementations; the node decodes each
 * eth_call, runs the implementation and ABI-encodes the answer, so the code
 * under test goes through real viem encoding and decoding. Calls to an
 * unknown contract or function revert, like a node would. Nothing is sent
 * anywhere and no key is involved.
 */
import {
  createPublicClient,
  custom,
  decodeFunctionData,
  encodeFunctionResult,
  type Abi,
  type Chain,
  type Address,
  type Hex,
  type PublicClient
} from "viem"
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js"
import { Client } from "@modelcontextprotocol/sdk/client/index.js"
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"

export type FakeContract = {
  abi: Abi
  functions: Record<string, (...args: readonly unknown[]) => unknown>
}

export type FakeNodeOptions = {
  chainId?: number
  /** Chain config for the client, for tools that read chain.blockExplorers. */
  chain?: Chain
  contracts: Record<string, FakeContract>
  /** Extra JSON-RPC methods, for example eth_getTransactionReceipt. */
  methods?: Record<string, (params: unknown) => unknown>
}

export type FakeNode = { client: PublicClient; requests: Array<{ method: string; params: unknown }> }

class RpcRevert extends Error {
  code = 3
  constructor(message: string) {
    super(message)
    this.name = "ExecutionRevertedError"
  }
}

export function fakeNode({ chainId = 56, chain, contracts, methods = {} }: FakeNodeOptions): FakeNode {
  const byAddress = new Map(Object.entries(contracts).map(([address, c]) => [address.toLowerCase(), c]))
  const requests: FakeNode["requests"] = []
  const client = createPublicClient({
    chain,
    transport: custom({
      async request({ method, params }) {
        requests.push({ method, params })
        if (method === "eth_chainId") return `0x${chainId.toString(16)}`
        if (methods[method]) return methods[method](params)
        if (method === "eth_call") {
          const [{ to, data }] = params as [{ to: Address; data: Hex }]
          const contract = byAddress.get(to.toLowerCase())
          if (!contract) throw new RpcRevert(`no contract at ${to}`)
          const { functionName, args } = decodeFunctionData({ abi: contract.abi, data })
          const impl = contract.functions[functionName]
          if (!impl) throw new RpcRevert(`${functionName} is not implemented by ${to}`)
          return encodeFunctionResult({ abi: contract.abi, functionName, result: impl(...(args ?? [])) } as never)
        }
        throw new Error(`fake node does not serve ${method}`)
      }
    })
  })
  return { client, requests }
}

/** Connect an in-memory MCP client to a server with one module registered. */
export async function connect(register: (server: McpServer) => void) {
  const server = new McpServer({ name: "test", version: "0.0.0" })
  register(server)
  const [clientSide, serverSide] = InMemoryTransport.createLinkedPair()
  const client = new Client({ name: "test-client", version: "0.0.0" })
  await Promise.all([server.connect(serverSide), client.connect(clientSide)])
  return {
    async call(name: string, args: Record<string, unknown> = {}) {
      const res = await client.callTool({ name, arguments: args })
      const text = (res.content as Array<{ type: string; text: string }>)[0].text
      let json: any = null
      try {
        json = JSON.parse(text)
      } catch {
        // Error results are plain text, not JSON.
      }
      return { isError: res.isError === true, text, json }
    },
    close: () => client.close()
  }
}
