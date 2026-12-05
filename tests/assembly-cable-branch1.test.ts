import { expect, test } from "bun:test"
import {
  type AssemblyCableBranchProps,
  assemblyCableBranchProps,
  assemblyProps,
} from "lib"

test("assembly.cablebranch states one leg's endpoint, connector and length", () => {
  expect(assemblyProps.cablebranch).toBe(assemblyCableBranchProps)
  const branch: AssemblyCableBranchProps = {
    to: " .J2 ",
    toConnectorName: " P2 ",
    connectorModel: "jst_ph_pins3",
    length: "100mm",
    lengthTolerance: 5,
  }
  expect(assemblyCableBranchProps.parse(branch)).toEqual({
    to: ".J2",
    toConnectorName: "P2",
    connectorModel: "jst_ph_pins3",
    length: 100,
    lengthTolerance: 5,
  })
  expect(assemblyCableBranchProps.parse({ to: ".J3" })).toEqual({ to: ".J3" })
  for (const invalid of [
    { to: " " },
    { to: undefined },
    { lengthTolerance: 5 },
    { length: 0 },
    { length: 100, lengthTolerance: -1 },
    { toConnectorName: "" },
    { connectorModel: " " },
  ])
    expect(
      assemblyCableBranchProps.safeParse({ to: ".J2", ...invalid }).success,
    ).toBe(false)
})
