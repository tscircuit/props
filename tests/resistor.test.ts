import { expect, test } from "bun:test"
import { resistorProps, type ResistorProps } from "lib/components/resistor"

test("should parse schOrientation for resistor", () => {
  const raw: ResistorProps = {
    name: "R1",
    resistance: 1000,
    schOrientation: "vertical",
  }

  const parsed = resistorProps.parse(raw)
  expect(parsed.schOrientation).toBe("vertical")
})

test("should parse tolerance percentage for resistor", () => {
  const raw: ResistorProps = {
    name: "R2",
    resistance: 2200,
    tolerance: "5%",
  }

  const parsed = resistorProps.parse(raw)
  expect(parsed.tolerance).toBeCloseTo(0.05)
})

test("should parse resistance strings to numbers", () => {
  const parsed = resistorProps.parse({
    name: "R3",
    resistance: "10k",
  })

  const parsedResistance: number = parsed.resistance
  expect(parsedResistance).toBe(10000)
})

test("should map supported resistor imperial footprints", () => {
  const supportedFootprints = ["01005", "0402", "2512"] as const

  for (const footprint of supportedFootprints) {
    const raw: ResistorProps = {
      name: `R_${footprint}`,
      resistance: 4700,
      footprint,
    }

    const parsed = resistorProps.parse(raw)
    expect(parsed.footprint).toBe(`res${footprint}`)
  }
})

test("should preserve non-generic resistor footprints", () => {
  const raw: ResistorProps = {
    name: "R4",
    resistance: 10000,
    footprint: "kicad:R_0402_1005Metric",
  }

  const parsed = resistorProps.parse(raw)
  expect(parsed.footprint).toBe("kicad:R_0402_1005Metric")
})

test("should parse valid tolerance formats including whitespace and scientific notation", () => {
  const cases: Array<[ResistorProps["tolerance"], number]> = [
    ["5%", 0.05],
    [" 5% ", 0.05],
    ["1% ", 0.01],
    ["5 %", 0.05],
    ["0.05", 0.05],
    [0.05, 0.05],
    ["1e-2", 0.01],
    ["+5%", 0.05],
    ["0%", 0],
    ["100%", 1],
  ]

  for (const [tolerance, expected] of cases) {
    const parsed = resistorProps.parse({
      name: "R_tol",
      resistance: 1000,
      tolerance,
    })
    expect(parsed.tolerance).toBeCloseTo(expected)
  }
})

test("should reject malformed tolerance strings instead of truncating", () => {
  const invalidValues = [
    "0.05abc",
    "5%%",
    "5%abc",
    "0.1.2",
    "",
    "   ",
    "%",
    "0x1",
    "1e",
    "abc",
  ]

  for (const tolerance of invalidValues) {
    const result = resistorProps.safeParse({
      name: "R_bad",
      resistance: 1000,
      tolerance,
    })
    expect(result.success).toBe(false)
  }
})

test("should reject out-of-range and non-finite tolerance values", () => {
  const negativeValues = ["-5%", "-0.1"]
  for (const tolerance of negativeValues) {
    const result = resistorProps.safeParse({
      name: "R_neg",
      resistance: 1000,
      tolerance,
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe(
        "Tolerance must be non-negative",
      )
    }
  }

  const overRangeValues: Array<ResistorProps["tolerance"]> = ["101%", 1.5]
  for (const tolerance of overRangeValues) {
    const result = resistorProps.safeParse({
      name: "R_over",
      resistance: 1000,
      tolerance,
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe(
        "Tolerance cannot be greater than 100%",
      )
    }
  }

  const nonFiniteValues: Array<ResistorProps["tolerance"]> = [
    Number.POSITIVE_INFINITY,
    Number.NEGATIVE_INFINITY,
    "1e1000",
    "1e1000%",
    "-1e1000",
  ]
  for (const tolerance of nonFiniteValues) {
    const result = resistorProps.safeParse({
      name: "R_nonfinite",
      resistance: 1000,
      tolerance,
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe("Tolerance must be finite")
    }
  }

  for (const tolerance of [Number.NaN, "NaN", "Infinity"]) {
    const result = resistorProps.safeParse({
      name: "R_nan",
      resistance: 1000,
      tolerance,
    })
    expect(result.success).toBe(false)
  }

  expect(
    resistorProps.parse({ name: "R_undef", resistance: 1000 }).tolerance,
  ).toBeUndefined()
})
