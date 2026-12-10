# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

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
