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

test("pill holes without required dimensions throw", () => {
  const raw = {
    shape: "pill",
    width: "4mm",
  }

  expect(() => holeProps.parse(raw)).toThrow()
})

test("circle holes without diameter or radius are rejected instead of producing NaN", () => {
  expect(holeProps.safeParse({}).success).toBe(false)
  expect(holeProps.safeParse({ name: "H1", shape: "circle" }).success).toBe(
    false,
  )
  const shapelessResult = holeProps.safeParse({
    width: "4mm",
    height: "1.5mm",
  })
  expect(shapelessResult.success).toBe(false)
  if (!shapelessResult.success) {
    const firstIssue = shapelessResult.error.issues[0]
    expect(firstIssue?.code).toBe("invalid_union")
    if (firstIssue?.code === "invalid_union") {
      expect(firstIssue.unionErrors[0]?.issues[0]?.message).toContain("shape")
    }
  }
})

test("circle holes reject zero, negative, and non-finite diameter or radius", () => {
  expect(holeProps.safeParse({ diameter: 0 }).success).toBe(false)
  expect(holeProps.safeParse({ diameter: "-1mm" }).success).toBe(false)
  expect(holeProps.safeParse({ radius: 0 }).success).toBe(false)
  expect(holeProps.safeParse({ radius: -0.5 }).success).toBe(false)
  expect(holeProps.safeParse({ diameter: "not-a-distance" }).success).toBe(
    false,
  )
})

test("pill, oval, and rect holes reject zero, negative, and non-finite width or height", () => {
  expect(
    holeProps.safeParse({ shape: "rect", width: 0, height: 2 }).success,
  ).toBe(false)
  expect(
    holeProps.safeParse({ shape: "pill", width: "-1mm", height: "2mm" })
      .success,
  ).toBe(false)
  expect(
    holeProps.safeParse({
      shape: "oval",
      width: "2mm",
      height: Number.POSITIVE_INFINITY,
    }).success,
  ).toBe(false)
  expect(
    holeProps.safeParse({ shape: "rect", width: "bad", height: "2mm" }).success,
  ).toBe(false)
})
