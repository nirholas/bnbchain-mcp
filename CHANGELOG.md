# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Changed

- README rewritten to match the server: removed the invented roadmap, demo output, data-source table and networks the code does not support.
- Documentation site rebuilt around the real server (118 tools, 34 prompts). The tools and prompts references and `llms-full.txt` are generated from the running server by `scripts/generate-docs.mjs`.
- `AGENTS.md`, `CLAUDE.md`, `GEMINI.md` and `llms.txt` now list the commands that work and the real tool count.
- The site publishes `robots.txt`, `llms.txt`, `llms-full.txt` and `/.well-known/security.txt`, and every page has Open Graph, Twitter card and JSON-LD metadata.
- `CITATION.cff`, `SECURITY.md` and the Claude Code plugin manifest corrected (version 1.0.5, accurate description).

### Removed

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
