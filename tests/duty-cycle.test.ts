import { expect, test } from "bun:test"
import { currentSourceProps } from "lib/components/currentsource"
import { voltageSourceProps } from "lib/components/voltagesource"
import { z } from "zod"

const sources = [
  { label: "voltagesource", schema: voltageSourceProps },
  { label: "currentsource", schema: currentSourceProps },
] as const

for (const { label, schema } of sources) {
  test(`${label}: parses valid numeric and string dutyCycle values`, () => {
    const validCases: Array<[number | string, number]> = [
      [0, 0],
      [0.25, 0.25],
      [1, 1],
      ["0", 0],
      ["0.5", 0.5],
      ["1", 1],
      [".5", 0.5],
      ["1e-1", 0.1],
      ["50%", 0.5],
      ["50% ", 0.5],
      [" 50% ", 0.5],
      ["50 %", 0.5],
      [" 12.5 % ", 0.125],
      [".5%", 0.005],
      ["50.%", 0.5],
      ["1e1%", 0.1],
      ["+0.5", 0.5],
      ["+50%", 0.5],
      ["0%", 0],
      ["100%", 1],
    ]

    for (const [input, expected] of validCases) {
      const parsed = schema.parse({ name: "src", dutyCycle: input })
      expect(parsed.dutyCycle).toBeCloseTo(expected, 10)
    }
  })

  test(`${label}: rejects malformed dutyCycle strings instead of truncating`, () => {
    const invalidStrings = [
      "0.5abc",
      "50%%",
      "0.75 volts",
      "0.1.2",
      "50% extra",
      "",
      "   ",
      "%",
      ".",
      "NaN",
      "Infinity",
      "-Infinity",
      "0x1",
      "1e",
      "abc50%",
    ]

    for (const input of invalidStrings) {
      expect(() => schema.parse({ name: "src", dutyCycle: input })).toThrow(
        z.ZodError,
      )
    }
  })

  test(`${label}: rejects out-of-range and non-finite dutyCycle values with clear bounds errors`, () => {
    expect(() => schema.parse({ name: "src", dutyCycle: -0.1 })).toThrow(
      "Duty cycle must be non-negative",
    )
    expect(() => schema.parse({ name: "src", dutyCycle: "-10%" })).toThrow(
      "Duty cycle must be non-negative",
    )
    expect(() => schema.parse({ name: "src", dutyCycle: "-0.1" })).toThrow(
      "Duty cycle must be non-negative",
    )
    expect(() => schema.parse({ name: "src", dutyCycle: 1.5 })).toThrow(
      "Duty cycle cannot be greater than 100%",
    )
    expect(() => schema.parse({ name: "src", dutyCycle: "150%" })).toThrow(
      "Duty cycle cannot be greater than 100%",
    )
    expect(() => schema.parse({ name: "src", dutyCycle: "1.5" })).toThrow(
      "Duty cycle cannot be greater than 100%",
    )
    expect(() => schema.parse({ name: "src", dutyCycle: Number.NaN })).toThrow(
      z.ZodError,
    )
    expect(() =>
      schema.parse({ name: "src", dutyCycle: Number.POSITIVE_INFINITY }),
    ).toThrow(z.ZodError)
  })
}
