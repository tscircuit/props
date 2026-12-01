import { expect, test } from "bun:test"
import { constraintProps } from "lib/components/constraint"

test.failing("sameX constraint keeps its sameX flag after parsing", () => {
  expect(
    constraintProps.parse({ pcb: true, sameY: true, for: [".A", ".B"] }),
  ).toEqual({ pcb: true, sameY: true, for: [".A", ".B"] })
  expect(
    constraintProps.parse({ pcb: true, sameX: true, for: [".A", ".B"] }),
  ).toEqual({ pcb: true, sameX: true, for: [".A", ".B"] })
})
