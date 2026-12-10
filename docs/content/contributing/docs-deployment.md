---
description: How the BNB Chain MCP documentation site is built with MkDocs Material and deployed to Cloudflare Pages by hand with wrangler.
---

# Documentation Site Deployment

The documentation at [bnbchain-mcp.modelcontextprotocol.name](https://bnbchain-mcp.modelcontextprotocol.name) is a MkDocs Material site hosted on Cloudflare Pages.

| Item | Value |
|------|-------|
| Host | Cloudflare Pages, project `bnbchain-mcp-docs` |
| Production URL | `https://bnbchain-mcp.modelcontextprotocol.name` |
| Security headers | `docs/content/_headers` (copied into the build) |
| DNS | Proxied CNAME in the `modelcontextprotocol.name` Cloudflare zone, pointing to `bnbchain-mcp-docs.pages.dev` |

## Build

```bash
pip install -r docs/requirements.txt   # run from the repository root
cd docs
mkdocs build            # output: docs/site/
```

## Deploy

Export `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`, then run from the repository root:

```bash
npx wrangler@4 pages deploy docs/site --project-name=bnbchain-mcp-docs --branch=main
```

Deploys are manual. GitHub Actions is not used for this site.

## Verify

```bash
curl -sI https://bnbchain-mcp.modelcontextprotocol.name | head -1   # HTTP/2 200
curl -s https://bnbchain-mcp.modelcontextprotocol.name/llms.txt | head -3
curl -s https://bnbchain-mcp.modelcontextprotocol.name/.well-known/security.txt
```

`llms.txt` and `llms-full.txt` are copied from the repository root into the build by `docs/hooks.py`. Regenerate the tools reference and `llms-full.txt` with `node scripts/generate-docs.mjs` after `npm run build`, before building the site.

## Rollback

In the Cloudflare dashboard, open **Workers & Pages → bnbchain-mcp-docs → Deployments**.
Pick an earlier production deployment and select **Rollback to this deployment**.
