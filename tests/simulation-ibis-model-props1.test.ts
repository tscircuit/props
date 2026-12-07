import { expect, test } from "bun:test"
import { type SimulationIbisModelProps, simulationIbisModelProps } from "../lib"
test("IBIS models use a shared asset and explicit vendor pin bindings", () => {
  const model = {
    componentRef: ".U1",
    ibisModelAsset: {
      project_relative_path: "models/chip.ibs",
      url: "https://example.com/chip.ibs",
      mimetype: "text/plain",
    },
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
  for (const change of [
    { ibisModelAsset: { url: model.ibisModelAsset.url } },
    { ibisPinNameToPortLabel: {} },
  ]) {
    expect(
      simulationIbisModelProps.safeParse({ ...model, ...change }).success,
    ).toBe(false)
  }
  const { ibisModelAsset: _ibisModelAsset, ...bindings } = model
  for (const ibisModelUrl of [
    "models/chip.ibs",
    "./models/vendor files/chip.ibs",
    "https://example.com/chip.ibs",
    "http://example.com/chip.ibs?version=2",
  ]) {
    const withUrl = { ...bindings, ibisModelUrl }
    expect(simulationIbisModelProps.parse(withUrl)).toEqual(withUrl)
  }
  expect(
    simulationIbisModelProps.parse({
      ...bindings,
      ibisModelUrl: { default: "/assets/chip.ibs" },
    }),
  ).toEqual({ ...bindings, ibisModelUrl: "/assets/chip.ibs" })
})
