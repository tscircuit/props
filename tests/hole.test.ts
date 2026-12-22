import { expect, test } from "bun:test"
import { expectTypeOf } from "expect-type"
import type { z } from "zod"
import { type HoleProps, holeProps } from "../lib/components/hole"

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

test("circle holes accept holeDiameter alias and normalize diameter and radius", () => {
  const raw: HoleProps = {
    name: "H1",
    holeDiameter: "3.2mm",
    pcbX: -20,
    pcbY: 20,
  }

  expectTypeOf(raw).toMatchTypeOf<z.input<typeof holeProps>>()

  const parsed = holeProps.parse(raw)

  if (parsed.shape === undefined || parsed.shape === "circle") {
    expect(parsed.diameter).toBeCloseTo(3.2, 6)
    expect(parsed.radius).toBeCloseTo(1.6, 6)
    expect(parsed.pcbX).toBe(-20)
    expect(parsed.pcbY).toBe(20)
  } else {
    throw new Error("Expected circle hole props")
  }

  const explicitCircle = holeProps.parse({
    shape: "circle",
    holeDiameter: 2.5,
  })
  if (explicitCircle.shape === "circle") {
    expect(explicitCircle.diameter).toBe(2.5)
    expect(explicitCircle.radius).toBe(1.25)
  } else {
    throw new Error("Expected explicit circle hole props")
  }
})

test("circle holes accept consistent diameter, holeDiameter, and radius combinations", () => {
  const mixedUnits = holeProps.parse({
    diameter: "25.4mm",
    holeDiameter: "1in",
    radius: "0.5in",
  })
  if (mixedUnits.shape === undefined || mixedUnits.shape === "circle") {
    expect(mixedUnits.diameter).toBeCloseTo(25.4, 6)
    expect(mixedUnits.radius).toBeCloseTo(12.7, 6)
  } else {
    throw new Error("Expected circle hole props")
  }

  const aliasAndRadius = holeProps.parse({
    holeDiameter: "3.2mm",
    radius: "1.6mm",
    solderMaskMargin: "-0.1mm",
  })
  if (aliasAndRadius.shape === undefined || aliasAndRadius.shape === "circle") {
    expect(aliasAndRadius.diameter).toBeCloseTo(3.2, 6)
    expect(aliasAndRadius.radius).toBeCloseTo(1.6, 6)
    expect(aliasAndRadius.solderMaskMargin).toBeCloseTo(-0.1, 6)
  } else {
    throw new Error("Expected circle hole props")
  }
})

test("circle holes reject missing, conflicting, non-positive, or non-finite dimensions", () => {
  expect(() => holeProps.parse({})).toThrow()
  expect(() => holeProps.parse({ name: "H1", pcbX: -20, pcbY: 20 })).toThrow()
  expect(() => holeProps.parse({ shape: "circle" })).toThrow()

  expect(() =>
    holeProps.parse({ diameter: "2mm", holeDiameter: "3mm" }),
  ).toThrow()
  expect(() => holeProps.parse({ diameter: "4mm", radius: "3mm" })).toThrow()
  expect(() =>
    holeProps.parse({ holeDiameter: "3.2mm", radius: "2mm" }),
  ).toThrow()

  for (const invalid of [0, -1, "-2mm", Number.NaN, Number.POSITIVE_INFINITY]) {
    expect(() => holeProps.parse({ diameter: invalid })).toThrow()
    expect(() => holeProps.parse({ holeDiameter: invalid })).toThrow()
    expect(() => holeProps.parse({ radius: invalid })).toThrow()
  }

  // Derived pair must also remain finite and strictly positive at IEEE-754 limits.
  expect(() => holeProps.parse({ radius: Number.MAX_VALUE })).toThrow()
  expect(() => holeProps.parse({ diameter: Number.MIN_VALUE })).toThrow()
  expect(() => holeProps.parse({ holeDiameter: Number.MIN_VALUE })).toThrow()

  const maxFiniteCircle = holeProps.parse({ radius: Number.MAX_VALUE / 2 })
  if (
    maxFiniteCircle.shape === undefined ||
    maxFiniteCircle.shape === "circle"
  ) {
    expect(Number.isFinite(maxFiniteCircle.diameter)).toBe(true)
    expect(maxFiniteCircle.diameter).toBe(Number.MAX_VALUE)
    expect(maxFiniteCircle.radius).toBe(Number.MAX_VALUE / 2)
  } else {
    throw new Error("Expected circle hole props")
  }

  const minPositiveCircle = holeProps.parse({
    holeDiameter: Number.MIN_VALUE * 2,
  })
  if (
    minPositiveCircle.shape === undefined ||
    minPositiveCircle.shape === "circle"
  ) {
    expect(minPositiveCircle.diameter).toBe(Number.MIN_VALUE * 2)
    expect(minPositiveCircle.radius).toBe(Number.MIN_VALUE)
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
    name: "slot",
  }

  expectTypeOf(raw).toMatchTypeOf<z.input<typeof holeProps>>()

  const parsed = holeProps.parse(raw)

  if (parsed.shape === "oval") {
    expect(parsed.width).toBe(4)
    expect(parsed.height).toBe(1.5)
    expect(parsed.name).toBe("slot")
  } else {
    throw new Error("Expected oval hole props")
  }
})

test("pill, oval, and rect holes reject missing, non-positive, or non-finite dimensions", () => {
  const raw = {
    shape: "pill",
    width: "4mm",
  }

  expect(() => holeProps.parse(raw)).toThrow()

  for (const shape of ["pill", "oval", "rect"] as const) {
    for (const invalid of [
      0,
      -1,
      "-1.5mm",
      Number.NaN,
      Number.POSITIVE_INFINITY,
    ]) {
      expect(() =>
        holeProps.parse({ shape, width: invalid, height: "2mm" }),
      ).toThrow()
      expect(() =>
        holeProps.parse({ shape, width: "2mm", height: invalid }),
      ).toThrow()
    }
  }
})
