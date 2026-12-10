/**
 * The package version, inlined from package.json at build time so the server
 * always reports the version npm installed.
 */
import { version } from "../../package.json"

export const PACKAGE_VERSION: string = version
