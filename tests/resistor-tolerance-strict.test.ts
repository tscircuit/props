import { expect, test } from "bun:test"
import { resistorProps } from "lib/components/resistor"

test("parses whitespace-padded percentage tolerances and rejects trailing unit suffixes", () => {
  expect(
    resistorProps.parse({
      name: "R1",
      resistance: "10k",
      tolerance: " 0.5% ",
    }).tolerance,
  ).toBeCloseTo(0.005, 8)

  expect(
    resistorProps.parse({
      name: "R2",
      resistance: "10k",
      tolerance: "5 %",
    }).tolerance,
  ).toBeCloseTo(0.05, 8)

  for (const invalidTolerance of [
    "0.05ohm",
    "0.5% extra",
    "",
    Number.POSITIVE_INFINITY,
  ]) {
    expect(
      resistorProps.safeParse({
        name: "R3",
        resistance: "10k",
        tolerance: invalidTolerance,
      }).success,
    ).toBe(false)
  }
})
