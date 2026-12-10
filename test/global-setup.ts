/**
 * Build the published entry point once before any test file runs. Several
 * suites start build/index.js, and tsup cleans the output directory, so each
 * suite building on its own would race the others.
 */
import { execFileSync } from "node:child_process"
import { fileURLToPath } from "node:url"

export default function setup() {
  const root = fileURLToPath(new URL("..", import.meta.url))
  execFileSync("npm", ["run", "build"], { cwd: root, stdio: "ignore" })
}
