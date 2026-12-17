import { expect, test } from "bun:test"
import { chipProps, type PinAttributeMap, resistorProps } from "lib"

test("multiple passive contacts can share a differential pair polarity", () => {
  const positive = { name: "USB", polarity: "positive" } as const
  const pinAttributes = {
    A6: { isPassive: true, differentialPair: positive },
    B6: { isPassive: true, differentialPair: positive },
    A7: { differentialPair: { name: "USB", polarity: "negative" } },
    A8: { isPassive: true },
  } satisfies Record<string, PinAttributeMap>
  expect(chipProps.parse({ name: "J1", pinAttributes }).pinAttributes).toEqual(
    pinAttributes,
  )
})

test("ordinary resistor pins accept a pair and trim its name", () => {
  const parsed = resistorProps.parse({
    name: "R1",
    resistance: 100,
    pinAttributes: {
      pin1: { differentialPair: { name: " USB ", polarity: "negative" } },
    },
  })
  expect(parsed.pinAttributes?.pin1).toEqual({
    differentialPair: { name: "USB", polarity: "negative" },
  })
})

test("a pair requires a nonblank name and an explicit polarity", () => {
  for (const differentialPair of [
    { name: "  ", polarity: "positive" },
    { polarity: "negative" },
    { name: "USB" },
    { name: "USB", polarity: "+" },
  ]) {
    expect(
      chipProps.safeParse({
        name: "J1",
        pinAttributes: { A6: { differentialPair } },
      }).success,
    ).toBe(false)
  }
})
