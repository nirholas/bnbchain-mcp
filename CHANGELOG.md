# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

## [1.1.0] - 2026-12-10

### Fixed

- Lending: `get_lending_rates` on an Aave market without an `asset` failed with "Could not fetch rates"; the error and the tool description now say the asset address is needed.
- Staking: `get_staking_apr` returned `0%` when the contract lacked `rewardRate()` or `totalSupply()`, as if the pool paid nothing. It now returns `estimatedAPR: null` and names the missing getter, reports an empty pool as such, and does the calculation in integer math. The `get_staking_protocols` empty-network note now has a regression test.
- Security: `check_contract_bytecode` linked every contract to etherscan.io whatever the network, reported the code size in hex characters, and labelled a byte pattern that is not UUPS as a UUPS proxy. It now detects EIP-1167 clones (with their target) and ERC-1967 proxies (implementation read from the storage slot), reports the size in bytes, and links the explorer of the chain it queried. `check_address_type` reports the code size in bytes and no longer advertises "known entity" lookups it cannot do. `check_approval_risks` lists the allowance reads that failed (`unreadable`) instead of reporting a clean wallet, and its description says it only checks the configured DEX spenders.
- Gas: `calculate_tx_cost` is described as returning native and USD cost but returned only a note that USD needs a price feed. It now prices the cost from the chain's Chainlink native token feed (with the feed address and update time), and returns `usd: null` with the reason on chains that have no configured feed, such as opBNB. `get_standard_gas_limits` no longer lists a `bridge` operation, which had no bridge behind it.
- Domains: `check_ens_availability` called a name available when it did not resolve to an address (a registered name with no address record) and when the RPC call failed outright. It now asks the ENS `.eth` registrar (`available` and `nameExpires`), returns the expiry of a taken name, and reports a failed call as an error.
- Governance: `calculate_proposal_id` hashed a JSON string and returned an id no Governor would use, while claiming to match OpenZeppelin. It now computes `keccak256(abi.encode(targets, values, calldatas, descriptionHash))` and returns the id as a uint256 (decimal and hex); the test pins it to the value the live ENS Governor returns for the same arguments.
- Swap: `get_dex_liquidity` returned a placeholder message. It now reads the pair's reserves on chain (router `factory()`, factory `getPair`, pair `getReserves`, token decimals and symbols) from every configured Uniswap V2 style DEX on the network, or the one named by `dex`, and reports the DEXes that have no pair.
- Swap: `get_swap_quote` reported a constant `"< 1%"` price impact. It now measures it from the router (the quote for the full amount against a quote for a thousandth of it) and returns `null` with a note when the trade is too small to measure. `get_price_impact` uses the same exact integer calculation instead of floating point.
- Tool failures are now flagged `isError: true` in the MCP result. They came back as ordinary text starting with "Error", so a client could not tell a failure from a result.
- Logging: every log line now goes to stderr (stdout carries only MCP frames), received messages are logged at DEBUG instead of ERROR, startup and shutdown at INFO, and colour codes are off when stderr is not a terminal. `LOG_LEVEL` controls verbosity.
- Prompts: the 26 prompts that take arguments failed at `prompts/get` with `keyValidator._parse is not a function`; they now declare real zod argument schemas.
- Events: `get_contract_logs`, `get_erc20_transfers`, `get_approval_events`, `get_logs_by_topic` and `get_recent_events` sent no topic filter to the node (viem `getLogs` has no `topics` option), so they returned unfiltered logs. They now use `eth_getLogs` with the topics.
- Staking: `get_staking_protocols` now shows its "no pre-configured protocols" note when a network has none.
- Security: `check_address_type` no longer reports `isKnownScam`, which read from a list that was always empty.
- `server.json` icon now points at this repository's logo instead of an image from an unrelated repository.

### Changed

- `npm run typecheck` and `npm run lint` pass. Typecheck went from 438 errors to 0 and lint gained an ESLint 9 flat config (`eslint.config.js`).
- `npm run dev` runs `tsup --watch` and restarts the server, because `ts-node` could not resolve the `@/` alias or the `.js` import suffixes.
- Governance, staking and swap ABIs declare `stateMutability`, so contract reads are typed; the security audit prompt now names `check_contract_bytecode`.
- README rewritten to match the server: removed the invented roadmap, demo output, data-source table and networks the code does not support.
- Documentation site rebuilt around the real server (112 tools, 32 prompts). The tools and prompts references and `llms-full.txt` are generated from the running server by `scripts/generate-docs.mjs`.
- `@bnb-chain/greenfield-cosmos-types` is now a declared dependency (0.4.0-alpha.32, the version already in the lockfile); the Greenfield payment code imports it at runtime but it was only present through the SDK.
- `src/bnb.test.ts` replaced by `test/chains.test.ts` and `test/transfers.test.ts`. The old file never imported any code from this repository; every case asserted that a mocked viem or fetch returned what it was told to. The new tests run the real network tables, balance reads and BNB and BEP20 transfers against a JSON-RPC transport at the boundary, and check the signed transaction bytes (recipient, amount, token decimals) without broadcasting anything.
- `AGENTS.md`, `CLAUDE.md`, `GEMINI.md` and `llms.txt` now list the commands that work and the real tool count.
- The site publishes `robots.txt`, `llms.txt`, `llms-full.txt` and `/.well-known/security.txt`, and every page has Open Graph, Twitter card and JSON-LD metadata.
- `CITATION.cff`, `SECURITY.md` and the Claude Code plugin manifest corrected (version 1.1.0, accurate description).

### Removed

- An unused random-string helper in `src/gnfd/util.ts`.
- The bridge module (6 tools: `get_bridge_quote`, `execute_bridge`, `get_bridge_status`, `get_supported_bridges`, `estimate_bridge_time`, `get_bridge_fees`; 2 prompts: `analyze_bridge_route`, `bridge_portfolio`). Nothing real was behind it: quotes and fees were a flat 0.3% of the amount, times and supported chains were a static table, `execute_bridge` returned a "prepared" status without building or sending a transaction, and `get_bridge_status` always reported the destination as pending. The server has no bridge contract integration or aggregator API, so the tools were removed rather than renamed.
- Unregistered code that no entry point reached: `src/modules/`, `src/vendors/`, `src/sperax/` and the deployment and mev EVM modules. It exposed no tools and is in git history.
- Documentation pages and examples copied from another project that described tools this server does not have, the invented skills manifest (`SKILLS.md`), `.well-known/ai-plugin.json` and the fabricated demo images.

## [1.0.5] - 2026-12-10

### Fixed

- `--http` now starts the Streamable HTTP server. It previously fell through to stdio.
- The server reports the package version in `serverInfo`, `/health` and `/` instead of a hardcoded 1.0.0.

### Changed

- The npm package ships only the built server, README, LICENSE and server.json (6 files, down from 1,326).
- README tool reference regenerated from the live tool list (21 modules, 118 tools); configuration lists only the variables the server reads.
- server.json lists the real environment variables (`PRIVATE_KEY`, `LOG_LEVEL`).

## [1.0.0] - 2026-02-11

### Added

- Initial release
