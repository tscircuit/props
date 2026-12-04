import { expect, test } from "bun:test"
import { chipProps } from "../lib/components/chip"

test("pcbBodyOutline parses manufacturer body coordinates in footprint-local mm", () => {
  const props = chipProps.parse({
    name: "D_VM_TVS",
    pcbBodyOutline: [
      { x: "-2.25mm", y: "-1.5mm" },
      { x: "2.25mm", y: "-1.5mm" },
      { x: "2.25mm", y: "1.5mm" },
      { x: "-2.25mm", y: "1.5mm" },
    ],
  })
  expect(props.pcbBodyOutline).toEqual([
    { x: -2.25, y: -1.5 },
    { x: 2.25, y: -1.5 },
    { x: 2.25, y: 1.5 },
    { x: -2.25, y: 1.5 },
  ])
  expect(chipProps.parse({ name: "U1" }).pcbBodyOutline).toBeUndefined()
  expect(
    chipProps.safeParse({
      name: "U1",
      pcbBodyOutline: [
        { x: 0, y: 0 },
        { x: 1, y: 0 },
      ],
    }).success,
  ).toBe(false)
})
