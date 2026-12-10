import { z } from "zod"
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"

export function registerGovernancePrompts(server: McpServer) {
  server.prompt(
    "analyze_proposal",
    "Analyze a governance proposal in detail",
    {
      governorAddress: z.string().describe("Governor contract address"),
      proposalId: z.string().describe("Proposal ID"),
      network: z.string().describe("Network")
    },
    ({ governorAddress, proposalId, network }) => ({
      messages: [
        {
          role: "user" as const,
          content: {
            type: "text" as const,
            text: `Analyze governance proposal ${proposalId} on ${network} (Governor: ${governorAddress}).

Use the governance tools to:
1. Get proposal details with get_proposal_details
2. Get governance parameters with get_governance_params
3. Analyze voting distribution

Provide:
## Proposal Analysis

### Proposal #${proposalId}

### Current Status
- State: [Pending/Active/etc.]
- Deadline: [Block number and estimated time]

### Voting Summary
| Vote | Count | Percentage |
|------|-------|------------|
| For | | |
| Against | | |
| Abstain | | |

### Quorum Status
- Required: [X tokens]
- Current: [Y tokens]
- Met: [Yes/No]

### Analysis
- Likelihood of passing
- Key considerations
- Voting recommendations`
          }
        }
      ]
    })
  )

  server.prompt(
    "governance_participation",
    "Help user participate in governance",
    {
      walletAddress: z.string().describe("User's wallet address"),
      governorAddress: z.string().describe("Governor contract address"),
      network: z.string().describe("Network")
    },
    ({ walletAddress, governorAddress, network }) => ({
      messages: [
        {
          role: "user" as const,
          content: {
            type: "text" as const,
            text: `Help ${walletAddress} participate in governance for ${governorAddress} on ${network}.

Check:
1. Current voting power with get_voting_power
2. Governance parameters with get_governance_params
3. Any active proposals

Provide:
## Governance Participation Guide

### Your Voting Power
- Current voting power
- How to increase it (delegate, acquire tokens)

### Active Proposals
[List any active proposals]

### How to Vote
- Step-by-step voting instructions
- Gas considerations

### Best Practices
- Research proposals before voting
- Consider delegation
- Track proposal outcomes`
          }
        }
      ]
    })
  )
}
