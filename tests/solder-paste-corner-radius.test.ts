import { expect, test } from "bun:test"
import {
  rectSolderPasteProps,
  solderPasteProps,
  type RectSolderPasteProps,
} from "../lib"

const schemas = [
  ["rectSolderPasteProps", rectSolderPasteProps],
  ["solderPasteProps", solderPasteProps],
] as const
const rectangle = { shape: "rect", width: 2, height: 1 } as const

test.each(schemas)("%s parses optional cornerRadius", (_, schema) => {
  const authored: RectSolderPasteProps = { ...rectangle, cornerRadius: "400um" }
  expect(schema.parse(authored)).toMatchObject({ cornerRadius: 0.4 })
  for (const [cornerRadius, expected] of [
    [0.4, 0.4],
    ["0.4mm", 0.4],
    ["10mil", 0.254],
    [0, 0],
    ["0mm", 0],
  ] as const) {
    const parsed = schema.parse({
      ...rectangle,
      cornerRadius,
      pcbRotation: "30deg",
    })
    expect(Reflect.get(parsed, "cornerRadius")).toBeCloseTo(expected, 8)
    expect(parsed).toMatchObject({ width: 2, height: 1, pcbRotation: 30 })
  }
  expect(schema.parse(rectangle)).not.toHaveProperty("cornerRadius")
})

test.each(schemas)("%s rejects invalid cornerRadius", (_, schema) => {
  for (const cornerRadius of [
    true,
    null,
    {},
    "not-a-distance",
    NaN,
    Infinity,
    -0.4,
    "-0.4mm",
  ]) {
    expect(schema.safeParse({ ...rectangle, cornerRadius }).success).toBe(false)
  }
})
