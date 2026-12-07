import { expect, test } from "bun:test"
import { type SimulationIbisModelProps, simulationIbisModelProps } from "../lib"
test("IBIS models use a URL and explicit vendor pin bindings", () => {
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
  for (const change of [
    { ibisModelUrl: undefined },
    {
      ibisModelAsset: {
        project_relative_path: "models/chip.ibs",
        url: "https://example.com/chip.ibs",
        mimetype: "text/plain",
      },
    },
    { ibisPinNameToPortLabel: {} },
  ]) {
    expect(
      simulationIbisModelProps.safeParse({ ...model, ...change }).success,
    ).toBe(false)
  }
  for (const ibisModelUrl of [
    "models/chip.ibs",
    "./models/vendor files/chip.ibs",
    "https://example.com/chip.ibs",
    "http://example.com/chip.ibs?version=2",
  ]) {
    const withUrl = { ...model, ibisModelUrl }
    expect(simulationIbisModelProps.parse(withUrl)).toEqual(withUrl)
  }
  for (const ibisModelUrl of [
    "",
    "./",
    ".//chip.ibs",
    "../chip.ibs",
    "/models/chip.ibs",
    "models/./chip.ibs",
    "models/../chip.ibs",
    "models//chip.ibs",
    "models/chip.ibs/",
    "models\\chip.ibs",
    "C:/models/chip.ibs",
    "models/a:b.ibs",
    " models/chip.ibs",
    "models/chip.ibs ",
    "models/chip.ibs\u00a0",
    "models/chip.ibs\n",
    "models/chip.ibs\0",
    "models/chip.ibs?v=1",
    "models/chip.ibs#model",
    "javascript:alert(1)",
    "file:///models/chip.ibs",
    "//example.com/chip.ibs",
    "https://",
  ]) {
    expect(
      simulationIbisModelProps.safeParse({ ...model, ibisModelUrl }).success,
    ).toBe(false)
  }
})
