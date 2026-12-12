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

test("should parse trimmed resistor tolerance percentages and fractions", () => {
  expect(
    resistorProps.parse({ name: "R5", resistance: "10k", tolerance: " 0.5% " })
      .tolerance,
  ).toBeCloseTo(0.005)
  expect(
    resistorProps.parse({ name: "R6", resistance: "10k", tolerance: "0.01" })
      .tolerance,
  ).toBeCloseTo(0.01)
  expect(
    resistorProps.parse({ name: "R7", resistance: "10k", tolerance: 0.05 })
      .tolerance,
  ).toBeCloseTo(0.05)
  expect(
    resistorProps.parse({ name: "R8", resistance: "10k", tolerance: "±5%" })
      .tolerance,
  ).toBeCloseTo(0.05)
  expect(
    resistorProps.parse({ name: "R9", resistance: "10k", tolerance: "± 1%" })
      .tolerance,
  ).toBeCloseTo(0.01)
  expect(
    resistorProps.parse({ name: "R10", resistance: "10k", tolerance: "±0.05" })
      .tolerance,
  ).toBeCloseTo(0.05)
})

test("should reject malformed or out-of-range resistor tolerance values", () => {
  for (const tolerance of [
    "1ppm",
    "0.5foo",
    "5%%",
    "±",
    "±%",
    "±±5%",
    "NaN",
    "Infinity",
    "-1%",
    "150%",
  ]) {
    const result = resistorProps.safeParse({
      name: "R_bad",
      resistance: "10k",
      tolerance,
    })
    expect(result.success).toBe(false)
  }

  const badStringResult = resistorProps.safeParse({
    name: "R_bad_unit",
    resistance: "10k",
    tolerance: "1ppm",
  })
  expect(badStringResult.success).toBe(false)
  if (!badStringResult.success) {
    const firstIssue = badStringResult.error.issues[0]
    expect(firstIssue?.code).toBe("invalid_union")
    if (firstIssue?.code === "invalid_union") {
      expect(firstIssue.unionErrors[0]?.issues[0]?.message).toBe(
        "Expected a tolerance fraction or percentage",
      )
    }
  }
})
