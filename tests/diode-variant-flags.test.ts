import { expect, test } from "bun:test"
import { diodeProps } from "lib/components/diode"

test("boolean variant flags set matching variant including avalanche and reject conflicts", () => {
  const avalancheParsed = diodeProps.parse({ name: "D1", avalanche: true })
  expect(avalancheParsed.avalanche).toBe(true)
  expect(avalancheParsed.standard).toBe(false)
  expect(avalancheParsed.variant).toBe("avalanche")

  const schottkyParsed = diodeProps.parse({ name: "D2", schottky: true })
  expect(schottkyParsed.schottky).toBe(true)
  expect(schottkyParsed.variant).toBe("schottky")

  expect(
    diodeProps.safeParse({ name: "D3", variant: "zener", schottky: true })
      .success,
  ).toBe(false)
  expect(
    diodeProps.safeParse({ name: "D4", variant: "avalanche", avalanche: false })
      .success,
  ).toBe(false)
})
