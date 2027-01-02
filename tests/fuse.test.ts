import { expect, test } from "bun:test"
import { fuseProps, type FuseProps } from "../lib/components/fuse"

test("fuseProps parses numeric and SI unit currentRating and voltageRating", () => {
  expect(
    fuseProps.parse({
      name: "F1",
      currentRating: 2,
    }),
  ).toEqual({
    name: "F1",
    currentRating: 2,
  })

  expect(
    fuseProps.parse({
      name: "F1",
      currentRating: "500mA",
      voltageRating: "24V",
    }),
  ).toEqual({
    name: "F1",
    currentRating: 0.5,
    voltageRating: 24,
  })

  const parsed: FuseProps = fuseProps.parse({
    name: "F2",
    currentRating: " 1.5 kA ",
    voltageRating: "500mV",
  })
  expect(parsed.currentRating).toBe(1500)
  expect(parsed.voltageRating).toBe(0.5)

  expect(
    fuseProps.parse({
      name: "F3",
      currentRating: "1e-3",
      voltageRating: "3.3e1",
    }),
  ).toMatchObject({
    currentRating: 0.001,
    voltageRating: 33,
  })
})

test("fuseProps rejects non-positive, non-finite, and mismatched-unit ratings", () => {
  const badCurrentRatings: unknown[] = [
    0,
    -1,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.NEGATIVE_INFINITY,
    "",
    "   ",
    "0A",
    "-2A",
    "5V",
    "10mm",
    "abc",
    "1e309",
    "1e309A",
  ]

  for (const currentRating of badCurrentRatings) {
    expect(() =>
      fuseProps.parse({
        name: "F1",
        currentRating,
      }),
    ).toThrow()
  }

  const badVoltageRatings: unknown[] = [
    0,
    -5,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.NEGATIVE_INFINITY,
    "",
    "   ",
    "0V",
    "-12V",
    "2A",
    "10mm",
    "abc",
    "1e309",
    "1e309V",
  ]

  for (const voltageRating of badVoltageRatings) {
    expect(() =>
      fuseProps.parse({
        name: "F1",
        currentRating: "1A",
        voltageRating,
      }),
    ).toThrow()
  }
})
