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
  for (const tolerance of [0.05, "0.05", "5%", "5% ", " 5 % ", "5e-2"]) {
    const raw: ResistorProps = {
      name: "R2",
      resistance: 2200,
      tolerance,
    }

    const parsed = resistorProps.parse(raw)
    expect(parsed.tolerance).toBeCloseTo(0.05)
  }
})

test("should reject malformed and out-of-range resistor tolerances", () => {
  for (const tolerance of [
    "5%%",
    "0.05 ohms",
    "0.1.2",
    "5% extra",
    "-5%",
    "101%",
    "",
    -0.05,
    1.01,
    Number.NaN,
    Number.POSITIVE_INFINITY,
  ]) {
    const result = resistorProps.safeParse({
      name: "R2",
      resistance: 2200,
      tolerance,
    })
    expect(result.success).toBe(false)
  }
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
