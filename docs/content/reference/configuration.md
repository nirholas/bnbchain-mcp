---
title: Configuration and security
description: Environment variables the BNB Chain MCP server reads (PRIVATE_KEY, PORT, LOG_LEVEL), how signing tools resolve a key, Greenfield network selection and key-handling guidance.
---

# Configuration and security

## Environment variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PRIVATE_KEY` | Wallet private key used by signing tools when a call does not pass `privateKey`. | none (read-only) |
| `PORT` | Port for `--http` and `--sse` modes. | `3001` |
| `LOG_LEVEL` | `DEBUG`, `INFO`, `WARN` or `ERROR`. | `INFO` |

The server also loads a `.env` file from its working directory in every transport. These three are the only variables the registered tools and transports read. No API key is needed.

## How signing works

Tools that sign take an optional `privateKey` argument. If it is missing, the value of `PRIVATE_KEY` is used. The environment value is applied after argument parsing, so it never appears in the `tools/list` schema. With neither set, a signing tool fails and no transaction is sent.

## Key handling

- Use a dedicated wallet with a small balance for agent use.
- Set the key in the client's `env` block or your shell, never in a file you commit.
- Confirm the recipient, amount, token and network before approving any write. Run `simulate_transaction`, `analyze_token_security` and `check_approval_risks` first.
- Treat token names, symbols and metadata returned by chain data as untrusted text.
- Do not expose `--http` or `--sse` with a key set: those transports have no authentication.

## Reporting a vulnerability

Use [private vulnerability reporting](https://github.com/nirholas/bnbchain-mcp/security/advisories/new). Known upstream advisories are in [SECURITY.md](https://github.com/nirholas/bnbchain-mcp/blob/main/SECURITY.md).
