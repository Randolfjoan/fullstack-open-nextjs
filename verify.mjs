// Local verification of the delivery. It runs, in order and stopping at the
// first failure of a step:
//
//   1. npm run lint
//   2. npm run build
//
// The end to end tests of the course are run separately with
// `npm run test:e2e`, because they empty the database they are pointed at
// (.env.local, or .env.test when CI is set).

import { spawnSync } from "node:child_process"

const root = process.cwd()
const windows = process.platform === "win32"

// npm is a .cmd shim on Windows, so it is run through cmd.exe with explicit
// arguments instead of the shell option, which would not escape them.
const npmArgs = (args) =>
  windows
    ? ["cmd.exe", ["/d", "/s", "/c", `npm ${args.join(" ")}`]]
    : ["npm", args]

const step = (name, args) => {
  console.log(`\n=== ${name} ===`)
  const [command, commandArgs] = npmArgs(args)
  const result = spawnSync(command, commandArgs, { cwd: root, stdio: "inherit" })
  if (result.status !== 0) {
    console.error(`FAILED: ${name}`)
    process.exit(1)
  }
}

step("lint", ["run", "lint"])
step("build", ["run", "build"])

console.log("\nVERIFY OK")
