import { expect, test } from "bun:test"
import { switchProps } from "../lib/components/switch"

test("syncs matching switch type shorthands and rejects conflicting flags", () => {
  const spdtParsed = switchProps.parse({ name: "SW1", spdt: true })
  expect(spdtParsed.type).toBe("spdt")
  expect(spdtParsed.spdt).toBe(true)

  const matchingBoth = switchProps.parse({
    name: "SW2",
    type: "dpdt",
    dpdt: true,
  })
  expect(matchingBoth.type).toBe("dpdt")
  expect(matchingBoth.dpdt).toBe(true)

  expect(
    switchProps.safeParse({ name: "SW3", spst: true, dpdt: true }).success,
  ).toBe(false)
  expect(
    switchProps.safeParse({ name: "SW4", type: "spdt", spst: true }).success,
  ).toBe(false)
  expect(
    switchProps.safeParse({ name: "SW5", type: "spdt", spdt: false }).success,
  ).toBe(false)
  expect(
    switchProps.safeParse({
      name: "SW6",
      simStartClosed: true,
      simStartOpen: true,
    }).success,
  ).toBe(false)
})
