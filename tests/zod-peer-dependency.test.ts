import { expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { resistorProps } from "lib/index"

test("peerDependencies.zod constrains installation to Zod v3", () => {
  const packageJson = JSON.parse(
    readFileSync(new URL("../package.json", import.meta.url), "utf8"),
  ) as {
    devDependencies?: Record<string, string>
    peerDependencies?: Record<string, string>
  }

  const zodPeerRange = packageJson.peerDependencies?.zod
  expect(zodPeerRange).toBeDefined()
  expect(zodPeerRange).not.toBe("*")

  // Must accept Zod 3 releases (matching devDependencies.zod)
  expect(Bun.semver.satisfies("3.23.8", zodPeerRange!)).toBe(true)
  expect(Bun.semver.satisfies("3.25.67", zodPeerRange!)).toBe(true)
  expect(Bun.semver.satisfies("3.25.76", zodPeerRange!)).toBe(true)

  // Must reject Zod 4 until Zod 4 migration (#752) removes z.function().args(...)
  expect(Bun.semver.satisfies("4.0.0", zodPeerRange!)).toBe(false)
  expect(Bun.semver.satisfies("4.6.7", zodPeerRange!)).toBe(false)
})

test("root package entrypoint parses resistorProps cleanly under Zod v3", () => {
  const parsed = resistorProps.parse({ name: "R1", resistance: "10k" })
  expect(parsed.name).toBe("R1")
  expect(parsed.resistance).toBe(10000)
})
