---
title: Run BNB Chain MCP over Streamable HTTP or SSE, and connect ChatGPT
description: How to start the BNB Chain MCP server with --http or --sse, the endpoints it exposes (/mcp, /health, /sse), the PORT variable, and how to connect ChatGPT Developer Mode.
---

# HTTP, SSE and ChatGPT

## Streamable HTTP

```bash
npx -y @nirholas/bnbchain-mcp@latest --http
```

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/mcp` | POST | MCP messages. The first request of a session must be `initialize`; later requests carry the `mcp-session-id` header. |
| `/mcp` | GET, DELETE | Server-to-client stream for a session, and session termination. |
| `/health` | GET | JSON with `status`, `name`, `version` and the number of open sessions. |
| `/` | GET | JSON describing the server and its endpoints. |
| `/sse` | GET | Redirects (307) to `/mcp`. |

The port is `PORT` (default `3001`).

## Legacy SSE

```bash
npx -y @nirholas/bnbchain-mcp@latest --sse
```

Serves the SSE stream at `/sse` and accepts client messages at `/messages`, on the same `PORT`.

## ChatGPT Developer Mode

ChatGPT connects from OpenAI's servers, so the server URL must be reachable from the internet over HTTPS.

1. Start `--http` as above.
2. Expose port 3001 through an HTTPS tunnel or deploy it on a host you control.
3. In ChatGPT, enable Developer Mode, create an app and enter `https://<your-host>/mcp`.

## Security

The HTTP and SSE transports have no authentication and allow any origin (CORS `*`). Anyone who can reach the port can call every tool. If `PRIVATE_KEY` is set in the server's environment, they can sign with that wallet. Run remote transports without a key, bind them to a private network, or put an authenticating proxy in front.
