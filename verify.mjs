// Local verification of the delivery. It runs, in order and stopping at the
// first failure of a step:
//
//   1. npm run lint
//   2. npm run build
//   3. the end to end tests against the development server
//   4. the end to end tests against the production server
//
// The blogs are reset to the hardcoded list in the database before the end to
// end tests of each mode, so that every run starts from the same state.
//
// The end to end tests need a browser: they use the msedge channel, so the
// Edge that is already installed on the machine is driven and no browser is
// downloaded.

import { spawn, spawnSync } from "node:child_process"

const root = process.cwd()
const port = process.env.PORT ?? "3100"
const base = `http://localhost:${port}`
const windows = process.platform === "win32"

// npm is a .cmd shim on Windows, so it is run through cmd.exe with explicit
// arguments instead of the shell option, which would not escape them.
const npmArgs = (args) =>
  windows
    ? ["cmd.exe", ["/d", "/s", "/c", `npm ${args.join(" ")}`]]
    : ["npm", args]

const run = (command, args, options = {}) =>
  spawnSync(command, args, { cwd: root, stdio: "inherit", ...options })

const step = (name, args) => {
  console.log(`\n=== ${name} ===`)
  const [command, commandArgs] = npmArgs(args)
  const result = run(command, commandArgs)
  if (result.status !== 0) {
    console.error(`FAILED: ${name}`)
    process.exit(1)
  }
}

const waitForServer = async (timeoutMs = 180_000) => {
  const start = Date.now()
  while (Date.now() - start < timeoutMs) {
    try {
      const response = await fetch(base)
      if (response.ok) {
        return
      }
    } catch {
      // the server is not listening yet
    }
    await new Promise((resolve) => setTimeout(resolve, 1000))
  }
  throw new Error(`the server did not answer on ${base}`)
}

const e2e = async (script, label) => {
  console.log(`\n=== end to end tests, ${label} mode ===`)
  const seeded = run(process.execPath, ["db/seed.mjs"])
  if (seeded.status !== 0) {
    console.error("FAILED: the blogs could not be reset in the database")
    process.exit(1)
  }
  const [command, commandArgs] = npmArgs(["run", script, "--", "-p", port])
  const server = spawn(command, commandArgs, { cwd: root, stdio: "ignore" })
  try {
    await waitForServer()
    const result = run(process.execPath, ["e2e/run.mjs"], {
      env: { ...process.env, BASE_URL: base },
    })
    if (result.status !== 0) {
      console.error(`FAILED: end to end tests, ${label} mode`)
      process.exitCode = 1
    }
  } finally {
    if (windows) {
      spawnSync("taskkill", ["/pid", String(server.pid), "/T", "/F"], { stdio: "ignore" })
    } else {
      server.kill("SIGTERM")
    }
  }
}

step("lint", ["run", "lint"])
step("build", ["run", "build"])
await e2e("dev", "development")
await e2e("start", "production")

console.log(process.exitCode ? "\nVERIFY FAILED" : "\nVERIFY OK")
process.exit(process.exitCode ?? 0)
