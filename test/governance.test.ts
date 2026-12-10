import { afterAll, beforeAll, describe, expect, it } from "vitest"

import { registerGovernanceTools } from "../src/evm/modules/governance/tools.js"
import { connect } from "./helpers/fake-node.js"

let tools: Awaited<ReturnType<typeof connect>>
beforeAll(async () => {
  tools = await connect(registerGovernanceTools)
})
afterAll(() => tools.close())

describe("calculate_proposal_id", () => {
  // Expected value comes from calling hashProposal on the live OpenZeppelin
  // Governor at 0x323A76393544d5ecca80cd6ef2A560C6a395b7E3 (Ethereum mainnet)
  // with these arguments.
  const targets = ["0x5B38Da6a701c568545dCfcB03FcB875f56beddC4", "0xAb8483F64d9C6d1EcF9b849Ae677dD3315835cb2"]
  const values = ["0", "1000000000000000000"]
  const calldatas = [
    "0xa9059cbb0000000000000000000000005b38da6a701c568545dcfcb03fcb875f56beddc40000000000000000000000000000000000000000000000000000000000000064",
    "0x"
  ]
  const descriptionHash = "0x9b047a249b8062097d8116044de1969e300405101cb54e1fc7c659b4a0beb307"
  const onChainId = "50364205315942136111877136717206974632019070961801597644319171370171538275333"

  it("returns the id an OpenZeppelin Governor computes with hashProposal", async () => {
    const res = await tools.call("calculate_proposal_id", { targets, values, calldatas, descriptionHash })
    expect(res.isError).toBe(false)
    expect(res.json.proposalId).toBe(onChainId)
    expect(BigInt(res.json.proposalIdHex)).toBe(BigInt(onChainId))
  })

  it("rejects calls whose arrays differ in length", async () => {
    const res = await tools.call("calculate_proposal_id", { targets, values: ["0"], calldatas, descriptionHash })
    expect(res.isError).toBe(true)
    expect(res.text).toMatch(/same length/)
  })
})
