import { expect, test } from "bun:test"
import { type SimulationIbisModelProps, simulationIbisModelProps } from "../lib"
test("IBIS models use explicit vendor pin bindings", () => {
  const model = {
    componentRef: ".U1",
    ibisModelUrl: "models/chip.ibs",
    ibisComponentName: "DRIVER",
    ibisPinNameToPortLabel: { "1": "pin1" },
  } satisfies SimulationIbisModelProps
  expect(simulationIbisModelProps.parse(model)).toEqual(model)
  for (const removed of [
    { modelValueCorner: "typical" },
    { includePackageParasitics: true },
  ]) {
    expect(
      simulationIbisModelProps.safeParse({ ...model, ...removed }).success,
    ).toBe(false)
  }
  expect(
    simulationIbisModelProps.safeParse({ ...model, ibisPinNameToPortLabel: {} })
      .success,
  ).toBe(false)
})
