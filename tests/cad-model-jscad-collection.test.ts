import { expect, test } from "bun:test"
import { cadModelJscad, type CadModelJscad } from "../lib/common/cadModel"
import { resistorProps } from "../lib/components/resistor"

test("CAD model accepts independent JSCAD roots without combining or dropping colors", () => {
  const roots = [
    { type: "colorize", color: [1, 0, 0, 1], shape: { type: "cube", size: 2 } },
    {
      type: "colorize",
      color: [0, 0, 1, 1],
      shape: { type: "sphere", radius: 2 },
    },
  ]
  const model: CadModelJscad = { jscad: roots }
  expect(cadModelJscad.parse(model).jscad).toEqual(roots)
  expect(
    resistorProps.parse({ name: "R1", resistance: "1k", cadModel: model })
      .cadModel,
  ).toMatchObject(model)
  expect(cadModelJscad.parse({ jscad: roots[0] }).jscad).toEqual(roots[0]!)
  for (const jscad of [[], null, [null], ["cube"], [[roots[0]]]]) {
    expect(cadModelJscad.safeParse({ jscad }).success).toBe(false)
  }
})
