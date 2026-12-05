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

test("safeParse returns error instead of throwing for invalid oval/pill hole dimensions", () => {
  for (const shape of ["oval", "pill"] as const) {
    const badWidth = platedHoleProps.safeParse({
      shape,
      outerWidth: "3mm",
      outerHeight: "4mm",
      holeWidth: null,
      holeHeight: "1mm",
    })
    expect(badWidth.success).toBe(false)

    const badHeight = platedHoleProps.safeParse({
      shape,
      outerWidth: "3mm",
      outerHeight: "4mm",
      holeWidth: "1mm",
      holeHeight: {},
    })
    expect(badHeight.success).toBe(false)
  }
})

test("rejects oval/pill plated holes missing both holeWidth/innerWidth or holeHeight/innerHeight", () => {
  for (const shape of ["oval", "pill"] as const) {
    const missingBoth = platedHoleProps.safeParse({
      shape,
      outerWidth: "3mm",
      outerHeight: "4mm",
    })
    expect(missingBoth.success).toBe(false)

    const missingHeight = platedHoleProps.safeParse({
      shape,
      outerWidth: "3mm",
      outerHeight: "4mm",
      holeWidth: "1mm",
    })
    expect(missingHeight.success).toBe(false)

    const missingWidth = platedHoleProps.safeParse({
      shape,
      outerWidth: "3mm",
      outerHeight: "4mm",
      holeHeight: "1mm",
    })
    expect(missingWidth.success).toBe(false)
  }
})
