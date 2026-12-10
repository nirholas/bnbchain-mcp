/**
 * The package version, inlined from package.json at build time so the server
 * always reports the version npm installed.
 */
import pkg from "../../package.json" with { type: "json" }

export const PACKAGE_VERSION: string = pkg.version
