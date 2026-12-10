import { z } from "zod"
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"

export function registerStakingPrompts(server: McpServer) {
  server.prompt(
    "analyze_staking_opportunity",
    "Analyze a staking opportunity for risks and rewards",
    {
      stakingContract: z.string().describe("Staking contract address"),
      network: z.string().describe("Network")
    },
    ({ stakingContract, network }) => ({
      messages: [
        {
          role: "user" as const,
          content: {
            type: "text" as const,
            text: `Analyze the staking opportunity at ${stakingContract} on ${network}.

Use available tools to:
1. Get staking APR with get_staking_apr
2. Check pool size and details
3. Analyze contract security with security tools

Provide:
## Staking Opportunity Analysis

### Contract: ${stakingContract}
### Network: ${network}

### Returns
- Estimated APR
- Reward token
- Reward frequency

### Pool Metrics
- Total value locked
- Number of stakers (if available)
- Historical performance

### Risks
- Smart contract risk
- Impermanent loss (if applicable)
- Lock-up periods
- Centralization concerns

### Recommendation
[Your recommendation on whether to stake]`
          }
        }
      ]
    })
  )

  server.prompt(
    "optimize_staking_strategy",
    "Help optimize staking positions across protocols",
    {
      walletAddress: z.string().describe("Wallet address"),
      network: z.string().describe("Network")
    },
    ({ walletAddress, network }) => ({
      messages: [
        {
          role: "user" as const,
          content: {
            type: "text" as const,
            text: `Help optimize staking strategy for ${walletAddress} on ${network}.

Analyze:
1. Current staking positions
2. Available staking opportunities
3. Compare APRs across protocols

Provide recommendations for:
- Rebalancing existing positions
- New opportunities to consider
- Risk diversification
- Gas-efficient strategies`
          }
        }
      ]
    })
  )
}
