import { expect, test } from "bun:test"
import {
  chipProps,
  netAliasProps,
  netLabelProps,
  portProps,
  resistorProps,
  schematicBoxProps,
  schematicRectProps,
  schematicSymbolProps,
  schematicTableProps,
  schematicTextProps,
} from "lib"

test("rejects unsupported calc(...) expressions on schX and schY with a readable error", () => {
  const expressions = [
    "calc(U1.pin1.x - 2mm)",
    "calc(board.minX + 3mm)",
    "calc(1mm + 2mm)",
    "  calc(1mm + 2mm)  ",
  ]

  for (const expr of expressions) {
    const parsedX = resistorProps.safeParse({
      name: "R1",
      resistance: "1k",
      footprint: "0603",
      schX: expr,
    })
    expect(parsedX.success).toBe(false)
    if (!parsedX.success) {
      expect(parsedX.error.issues[0]?.path).toEqual(["schX"])
      expect(parsedX.error.issues[0]?.message).toContain("calc(...)")
    }

    const parsedY = resistorProps.safeParse({
      name: "R1",
      resistance: "1k",
      footprint: "0603",
      schY: expr,
    })
    expect(parsedY.success).toBe(false)
    if (!parsedY.success) {
      expect(parsedY.error.issues[0]?.path).toEqual(["schY"])
      expect(parsedY.error.issues[0]?.message).toContain("calc(...)")
    }
  }
})

test("rejects non-finite and malformed schematic coordinates across components", () => {
  const invalidValues = [
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.NEGATIVE_INFINITY,
    "",
    "   ",
    "abc",
    "NaN",
    "Infinity",
    "3mm + 2mm",
    "5V",
  ]

  for (const invalid of invalidValues) {
    expect(
      chipProps.safeParse({ name: "U1", schX: invalid as any }).success,
    ).toBe(false)
    expect(portProps.safeParse({ schY: invalid as any }).success).toBe(false)
    expect(netLabelProps.safeParse({ schX: invalid as any }).success).toBe(
      false,
    )
    expect(netAliasProps.safeParse({ schY: invalid as any }).success).toBe(
      false,
    )
    expect(
      schematicBoxProps.safeParse({
        width: 2,
        height: 2,
        schX: invalid as any,
      }).success,
    ).toBe(false)
    expect(
      schematicRectProps.safeParse({
        width: 2,
        height: 2,
        schY: invalid as any,
      }).success,
    ).toBe(false)
    expect(
      schematicSymbolProps.safeParse({
        name: "A",
        symbolName: "opamp",
        schX: invalid as any,
      }).success,
    ).toBe(false)
    expect(
      schematicTableProps.safeParse({ schY: invalid as any }).success,
    ).toBe(false)
    expect(
      schematicTextProps.safeParse({ text: "VCC", schX: invalid as any })
        .success,
    ).toBe(false)
  }
})

test("accepts finite numeric and unit schematic coordinates while preserving pcb calc strings", () => {
  expect(
    resistorProps.parse({
      name: "R1",
      resistance: "1k",
      footprint: "0603",
      pcbX: "calc(U1.pin1.x - 2mm)",
      schX: "3mm",
      schY: "-0.1in",
    }),
  ).toMatchObject({
    pcbX: "calc(U1.pin1.x - 2mm)",
    schX: 3,
    schY: -2.54,
  })

  expect(
    portProps.parse({
      schX: 0,
      schY: "500um",
    }),
  ).toMatchObject({
    schX: 0,
    schY: 0.5,
  })
})
