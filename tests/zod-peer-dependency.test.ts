import { expect, test } from "bun:test"
import packageJson from "../package.json"
import { platformConfig, resistorProps } from "../lib"

test("peerDependencies.zod constrains consumers to Zod 3", () => {
  expect(packageJson.peerDependencies.zod).toBe("3")
  expect(packageJson.peerDependencies.zod).toBe(packageJson.devDependencies.zod)
  expect(
    Bun.semver.satisfies("3.25.76", packageJson.peerDependencies.zod),
  ).toBe(true)
  expect(Bun.semver.satisfies("4.0.0", packageJson.peerDependencies.zod)).toBe(
    false,
  )

  expect(resistorProps.parse({ name: "R1", resistance: "10k" })).toMatchObject({
    name: "R1",
    resistance: 10000,
  })
  expect(platformConfig.parse({})).toEqual({})
})
