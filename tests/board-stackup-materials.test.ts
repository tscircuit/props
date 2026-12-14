import { expect, test } from "bun:test"
import { boardProps } from "../lib/components/board"

test("stackup materials keep explicit zeros, parse units and reject unknown or invalid values", () => {
  expect(boardProps.parse({}).pcbStackupMaterials).toBeUndefined()
  const materials = {
    permittivityFrequencyHz: "1GHz",
    maskThicknessMm: "0.015mm",
    copperRoughnessRmsUm: 0,
    maskLossTangent: 0,
  }
  expect(
    boardProps.parse({ pcbStackupMaterials: materials }).pcbStackupMaterials,
  ).toEqual({
    ...materials,
    permittivityFrequencyHz: 1e9,
    maskThicknessMm: 0.015,
  })
  for (const value of [
    { copperConductivitySm: 0 },
    { maskThicknessMm: -1 },
    { permittivityFrequencyHz: 0 },
    { maskRelativePermittivity: 0.9 },
    { laminateLossTangent: -1 },
    { copperRoughnessRmsUm: Infinity },
    { maskLoss: 0 },
  ]) {
    expect(boardProps.safeParse({ pcbStackupMaterials: value }).success).toBe(
      false,
    )
  }
})
