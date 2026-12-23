import { expect, test } from "bun:test"
import {
  platedHoleProps,
  type PlatedHoleProps,
} from "../lib/components/platedhole"
import { expectTypeOf } from "expect-type"
import type { z } from "zod"

test("should parse CircularHoleWithRectPlatedProps with all required fields", () => {
  const rawProps: PlatedHoleProps = {
    shape: "circular_hole_with_rect_pad",
    holeDiameter: 5,
    rectPadWidth: 10,
    rectPadHeight: 20,
  }

  expectTypeOf(rawProps).toMatchTypeOf<z.input<typeof platedHoleProps>>()

  const parsedProps = platedHoleProps.parse(rawProps)

  if (parsedProps.shape === "circular_hole_with_rect_pad") {
    expect(parsedProps.holeDiameter).toBe(5)
    expect(parsedProps.rectPadWidth).toBe(10)
    expect(parsedProps.rectPadHeight).toBe(20)
  } else {
    throw new Error(
      "Expected CircularHoleWithRectPlatedProps, but got a different shape",
    )
  }
})

test("should parse PillPlatedHoleProps with all required fields", () => {
  const rawProps: PlatedHoleProps = {
    shape: "pill",
    outerHeight: "3mm",
    outerWidth: "2.3mm",
    holeHeight: "2.7mm",
    holeWidth: "1.3mm",
  }

  expectTypeOf(rawProps).toMatchTypeOf<z.input<typeof platedHoleProps>>()

  const parsedProps = platedHoleProps.parse(rawProps)

  if (parsedProps.shape === "pill") {
    expect(parsedProps.holeHeight).toBe(2.7)
    expect(parsedProps.holeWidth).toBe(1.3)
    expect(parsedProps.outerHeight).toBe(3)
    expect(parsedProps.outerWidth).toBe(2.3)
  } else {
    throw new Error("Expected PillPlatedHoleProps, but got a different shape")
  }
})

test("should parse PillPlatedHoleProps with all required fields", () => {
  // @ts-expect-error DEPRECATED fields
  const rawProps: PlatedHoleProps = {
    shape: "pill",
    outerHeight: "3mm",
    outerWidth: "2.3mm",
    innerHeight: "2.7mm",
    innerWidth: "1.3mm",
  }

  expectTypeOf(rawProps).toMatchTypeOf<z.input<typeof platedHoleProps>>()

  const parsedProps = platedHoleProps.parse(rawProps)

  if (parsedProps.shape === "pill") {
    expect(parsedProps.holeHeight).toBe(2.7)
    expect(parsedProps.holeWidth).toBe(1.3)
    expect(parsedProps.outerHeight).toBe(3)
    expect(parsedProps.outerWidth).toBe(2.3)
  } else {
    throw new Error("Expected PillPlatedHoleProps, but got a different shape")
  }
})

test("should parse OvalPlatedHoleProps with all required fields", () => {
  const rawProps: PlatedHoleProps = {
    shape: "oval",
    outerHeight: "3mm",
    outerWidth: "2.3mm",
    holeHeight: "2.7mm",
    holeWidth: "1.3mm",
  }

  expectTypeOf(rawProps).toMatchTypeOf<z.input<typeof platedHoleProps>>()

  const parsedProps = platedHoleProps.parse(rawProps)

  if (parsedProps.shape === "oval") {
    expect(parsedProps.holeHeight).toBe(2.7)
    expect(parsedProps.holeWidth).toBe(1.3)
    expect(parsedProps.outerHeight).toBe(3)
    expect(parsedProps.outerWidth).toBe(2.3)
  } else {
    throw new Error("Expected OvalPlatedHoleProps, but got a different shape")
  }
})

test("should parse PlatedHoleProps with name and connectsTo", () => {
  const raw: PlatedHoleProps = {
    shape: "circle",
    name: "H1",
    holeDiameter: "1mm",
    outerDiameter: "2mm",
    padDiameter: "2mm",
    connectsTo: ["net1"],
  }

  expectTypeOf(raw).toMatchTypeOf<z.input<typeof platedHoleProps>>()

  const parsed = platedHoleProps.parse(raw)
  if (parsed.shape === "circle") {
    expect(parsed.name).toBe("H1")
    expect(parsed.connectsTo).toEqual(["net1"])
    expect(parsed.outerDiameter).toBe(2)
    expect(parsed.padDiameter).toBe(2)
  } else {
    throw new Error("Expected CirclePlatedHoleProps, but got a different shape")
  }
})

test("should infer circle shape when plated hole diameter props are provided", () => {
  const parsed = platedHoleProps.parse({
    holeDiameter: "1mm",
    outerDiameter: "2mm",
  })

  expect(parsed.shape).toBe("circle")
  if (parsed.shape === "circle") {
    expect(parsed.holeDiameter).toBe(1)
    expect(parsed.outerDiameter).toBe(2)
  }
})

test("should default to pinheader circle plated hole when shape is omitted", () => {
  const parsed = platedHoleProps.parse({})

  expect(parsed.shape).toBe("circle")
  if (parsed.shape === "circle") {
    expect(parsed.holeDiameter).toBeCloseTo(1.016)
    expect(parsed.outerDiameter).toBeCloseTo(2.54)
  }
})

test("should infer pill_hole_with_rect_pad when rect pad props are provided", () => {
  const parsed = platedHoleProps.parse({
    holeWidth: "1mm",
    holeHeight: "2mm",
    rectPadWidth: "3mm",
    rectPadHeight: "4mm",
  })

  expect(parsed.shape).toBe("pill_hole_with_rect_pad")
  if (parsed.shape === "pill_hole_with_rect_pad") {
    expect(parsed.holeWidth).toBe(1)
    expect(parsed.holeHeight).toBe(2)
    expect(parsed.rectPadWidth).toBe(3)
    expect(parsed.rectPadHeight).toBe(4)
  }
})

test("should reject oval and pill plated holes missing hole dimensions", () => {
  for (const shape of ["oval", "pill"] as const) {
    const missingBoth = platedHoleProps.safeParse({
      shape,
      outerWidth: "2.3mm",
      outerHeight: "3mm",
    })
    expect(missingBoth.success).toBe(false)
    if (!missingBoth.success) {
      const paths = missingBoth.error.issues.map((issue) =>
        issue.path.join("."),
      )
      expect(paths).toContain("holeWidth")
      expect(paths).toContain("holeHeight")
    }

    const missingHeight = platedHoleProps.safeParse({
      shape,
      outerWidth: "2.3mm",
      outerHeight: "3mm",
      holeWidth: "1.3mm",
    })
    expect(missingHeight.success).toBe(false)
    if (!missingHeight.success) {
      expect(missingHeight.error.issues[0]?.path).toEqual(["holeHeight"])
    }
  }
})

test("should return safeParse failure instead of throwing on invalid oval/pill hole dimensions", () => {
  const invalidString = platedHoleProps.safeParse({
    shape: "oval",
    outerWidth: "2.3mm",
    outerHeight: "3mm",
    holeWidth: "not-a-length",
    holeHeight: "1.5mm",
  })
  expect(invalidString.success).toBe(false)
  if (!invalidString.success) {
    expect(invalidString.error.issues[0]?.path).toEqual(["holeWidth"])
  }

  const invalidType = platedHoleProps.safeParse({
    shape: "pill",
    outerWidth: "2.3mm",
    outerHeight: "3mm",
    holeWidth: {} as any,
    holeHeight: "1.5mm",
  })
  expect(invalidType.success).toBe(false)
  if (!invalidType.success) {
    expect(invalidType.error.issues[0]?.path).toEqual(["holeWidth"])
  }
})

test("should require matching hole dimensions for hole_with_polygon_pad", () => {
  const padOutline = [
    { x: -1, y: -1 },
    { x: 1, y: -1 },
    { x: 1, y: 1 },
    { x: -1, y: 1 },
  ]

  const missingCircleDiameter = platedHoleProps.safeParse({
    shape: "hole_with_polygon_pad",
    holeShape: "circle",
    padOutline,
    holeOffsetX: 0,
    holeOffsetY: 0,
  })
  expect(missingCircleDiameter.success).toBe(false)
  if (!missingCircleDiameter.success) {
    expect(missingCircleDiameter.error.issues[0]?.path).toEqual([
      "holeDiameter",
    ])
  }

  const validCircle = platedHoleProps.safeParse({
    shape: "hole_with_polygon_pad",
    holeShape: "circle",
    holeDiameter: "1mm",
    padOutline,
    holeOffsetX: 0,
    holeOffsetY: 0,
  })
  expect(validCircle.success).toBe(true)

  const missingPillDims = platedHoleProps.safeParse({
    shape: "hole_with_polygon_pad",
    holeShape: "pill",
    padOutline,
    holeOffsetX: 0,
    holeOffsetY: 0,
  })
  expect(missingPillDims.success).toBe(false)
  if (!missingPillDims.success) {
    const paths = missingPillDims.error.issues.map((issue) =>
      issue.path.join("."),
    )
    expect(paths).toContain("holeWidth")
    expect(paths).toContain("holeHeight")
  }
})
