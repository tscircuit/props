import { expect, test } from "bun:test"
import { expectTypeOf } from "expect-type"
import { holeProps, type HoleProps } from "../lib/components/hole"
import type { z } from "zod"

test("circle holes compute missing diameter and accept pcbRotation", () => {
  const raw: HoleProps = {
    radius: 2,
    pcbRotation: 90,
  }

  expectTypeOf(raw).toMatchTypeOf<z.input<typeof holeProps>>()

  const parsed = holeProps.parse(raw)

  if (parsed.shape === undefined || parsed.shape === "circle") {
    expect(parsed.radius).toBe(2)
    expect(parsed.diameter).toBe(4)
    expect(parsed.pcbRotation).toBe(90)
  } else {
    throw new Error("Expected circle hole props")
  }
})

test("circle holes accept holeDiameter as alias of diameter", () => {
  const raw: HoleProps = {
    holeDiameter: "3.2mm",
    pcbRotation: 90,
  }

  expectTypeOf(raw).toMatchTypeOf<z.input<typeof holeProps>>()

  const parsed = holeProps.parse(raw)

  if (parsed.shape === undefined || parsed.shape === "circle") {
    expect(parsed.diameter).toBe(3.2)
    expect(parsed.radius).toBe(1.6)
    expect(parsed.pcbRotation).toBe(90)
  } else {
    throw new Error("Expected circle hole props")
  }
})

test("pill holes require width and height", () => {
  const raw: HoleProps = {
    shape: "pill",
    width: "4mm",
    height: "1.5mm",
    name: "slot",
  }

  expectTypeOf(raw).toMatchTypeOf<z.input<typeof holeProps>>()

  const parsed = holeProps.parse(raw)

  if (parsed.shape === "pill") {
    expect(parsed.width).toBe(4)
    expect(parsed.height).toBe(1.5)
    expect(parsed.name).toBe("slot")
  } else {
    throw new Error("Expected pill hole props")
  }
})

test("oval holes require width and height", () => {
  const raw: HoleProps = {
    shape: "oval",
    width: "4mm",
    height: "1.5mm",
    name: "oval",
  }

  expectTypeOf(raw).toMatchTypeOf<z.input<typeof holeProps>>()

  const parsed = holeProps.parse(raw)

  if (parsed.shape === "oval") {
    expect(parsed.width).toBe(4)
    expect(parsed.height).toBe(1.5)
    expect(parsed.name).toBe("oval")
  } else {
    throw new Error("Expected oval hole props")
  }
})

test("rect holes require width and height", () => {
  const parsed = holeProps.parse({
    shape: "rect",
    width: "3mm",
    height: "2mm",
  })

  if (parsed.shape === "rect") {
    expect(parsed.width).toBe(3)
    expect(parsed.height).toBe(2)
  } else {
    throw new Error("Expected rect hole props")
  }

  expect(holeProps.safeParse({ shape: "rect", width: "3mm" }).success).toBe(
    false,
  )
})

test("circle holes reject missing diameter, holeDiameter, and radius", () => {
  const inputs = [
    { shape: "circle", pcbX: 0, pcbY: 0 },
    { shape: "circle", pcbX: 0, pcbY: 0 },
    { name: "H1", pcbX: -20, pcbY: 20 },
  ]

  for (const input of inputs) {
    const result = holeProps.safeParse(input)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(JSON.stringify(result.error.issues)).toContain(
        "Circle hole requires diameter, holeDiameter, or radius",
      )
    }
  }
})

test("circle holes reject conflicting diameter, holeDiameter, and radius", () => {
  const cases = [
    {
      input: { diameter: "3.2mm", holeDiameter: "2mm" },
      message: "holeDiameter is an alias of diameter; they must match",
    },
    {
      input: { diameter: "4mm", radius: "3mm" },
      message: "radius must equal half of diameter",
    },
    {
      input: { holeDiameter: "4mm", radius: "3mm" },
      message: "radius must equal half of diameter",
    },
    {
      input: { diameter: "4mm", holeDiameter: "6mm", radius: "2mm" },
      message: "holeDiameter is an alias of diameter; they must match",
    },
    {
      input: { diameter: "4mm", holeDiameter: "4mm", radius: "1mm" },
      message: "radius must equal half of diameter",
    },
  ]

  for (const { input, message } of cases) {
    const result = holeProps.safeParse(input)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(JSON.stringify(result.error.issues)).toContain(message)
    }
  }
})

test("holes reject non-positive or non-finite dimensions while allowing negative solderMaskMargin", () => {
  for (const input of [
    { diameter: 0 },
    { diameter: -1 },
    { diameter: "-1mm" },
    { diameter: Number.NaN },
    { diameter: Number.POSITIVE_INFINITY },
    { holeDiameter: 0 },
    { holeDiameter: "-2mm" },
    { holeDiameter: Number.POSITIVE_INFINITY },
    { radius: 0 },
    { radius: -0.5 },
    { radius: Number.NaN },
    { shape: "pill", width: 0, height: "1.5mm" },
    { shape: "oval", width: "4mm", height: -1 },
    { shape: "rect", width: Number.POSITIVE_INFINITY, height: "2mm" },
  ]) {
    const result = holeProps.safeParse(input)
    expect(result.success).toBe(false)
  }

  const negativeMargin = holeProps.parse({
    diameter: "1mm",
    solderMaskMargin: -0.1,
    coveredWithSolderMask: true,
  })
  if (negativeMargin.shape === undefined || negativeMargin.shape === "circle") {
    expect(negativeMargin.diameter).toBe(1)
    expect(negativeMargin.radius).toBe(0.5)
    expect(negativeMargin.solderMaskMargin).toBe(-0.1)
  } else {
    throw new Error("Expected circle hole props")
  }
})
