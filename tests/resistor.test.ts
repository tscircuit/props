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

test("should parse trimmed tolerance strings and reject malformed tolerance strings", () => {
  expect(
    resistorProps.parse({ name: "R5", resistance: "1k", tolerance: " 1% " })
      .tolerance,
  ).toBeCloseTo(0.01)
  expect(
    resistorProps.parse({ name: "R6", resistance: "1k", tolerance: "0.5%" })
      .tolerance,
  ).toBeCloseTo(0.005)
  expect(
    resistorProps.parse({ name: "R7", resistance: "1k", tolerance: "0.05" })
      .tolerance,
  ).toBeCloseTo(0.05)

  for (const invalid of [
    "1%abc",
    "5%%",
    "0.5ppm",
    "0.05abc",
    "",
    "%",
    "150%",
    "-1%",
    "Infinity",
  ]) {
    const result = resistorProps.safeParse({
      name: "R_bad",
      resistance: "1k",
      tolerance: invalid,
    })
    expect(result.success).toBe(false)
  }
})
