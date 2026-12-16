import { expect, test } from "bun:test"
import { platedHoleProps } from "../lib/components/platedhole"

test("polygon pads accept a rotated slot", () => {
  const props = platedHoleProps.parse({
    shape: "hole_with_polygon_pad",
    holeShape: "rotated_pill",
    pcbRotation: "42deg",
    holeWidth: 0.5,
    holeHeight: 1.5,
    holeOffsetX: 0,
    holeOffsetY: 0,
    padOutline: [
      { x: -2, y: -2 },
      { x: 2, y: -2 },
      { x: 0, y: 2 },
    ],
  })
  expect(props).toMatchObject({ pcbRotation: 42 })
})
