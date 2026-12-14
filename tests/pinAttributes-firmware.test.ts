import { expect, test } from "bun:test"
import { chipProps } from "../lib/components/chip"

test("chip pin attributes express reference capacitor and converter control requirements", () => {
  const chip = chipProps.parse({
    name: "U1",
    pinAttributes: {
      VREF: {
        requiresDecouplingCapacitor: true,
        decouplingGroundPin: "VSS",
        minDecouplingCapacitance: "0.7uF",
      },
      EN: {
        isSoftwareControl: true,
        firmwareControlMode: "firmware_controlled",
        controlledPowerPins: ["VOUT"],
      },
    },
  })
  expect(chip.pinAttributes?.VREF?.minDecouplingCapacitance).toBeCloseTo(
    0.7e-6,
    12,
  )
  expect(chip.pinAttributes?.EN?.firmwareControlMode).toBe(
    "firmware_controlled",
  )
  expect(chipProps.parse({ name: "U2" }).pinAttributes).toBeUndefined()
  expect(
    chipProps.safeParse({
      pinAttributes: { EN: { firmwareControlMode: "auto" } },
    }).success,
  ).toBe(false)
})
