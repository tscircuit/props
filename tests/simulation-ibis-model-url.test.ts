import { expect, test } from "bun:test"
import {
  type SimulationIbisModelProps,
  ibisModelDefinition,
  simulationIbisModelProps,
} from "../lib"

test("IBIS declarations accept a project-relative path, hosted URL, or explicit asset", () => {
  const bindings = {
    componentRef: ".U1",
    ibisComponentName: "DRIVER",
    ibisPinNameToPortLabel: { "1": "DQ" },
  }
  for (const ibisModelUrl of [
    "models/chip.ibs",
    "./models/vendor files/chip.ibs",
    "https://example.com/chip.ibs",
    "http://example.com/chip.ibs?version=2",
  ]) {
    const model = {
      ...bindings,
      ibisModelUrl,
    } satisfies SimulationIbisModelProps
    expect(simulationIbisModelProps.parse(model)).toEqual(model)
  }

  const ibisModelAsset = {
    project_relative_path: "models/chip.ibs",
    url: "https://example.com/chip.ibs",
    mimetype: "text/plain",
  }
  const legacyModel = { ...bindings, ibisModelAsset }
  expect(simulationIbisModelProps.parse(legacyModel)).toEqual(legacyModel)

  const conflictingSources = {
    ...bindings,
    ibisModelUrl: "models/chip.ibs",
    ibisModelAsset,
  }
  const invalidModels = [
    bindings,
    conflictingSources,
    ...[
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
    ].map((ibisModelUrl) => ({ ...bindings, ibisModelUrl })),
  ]
  for (const model of invalidModels) {
    expect(simulationIbisModelProps.safeParse(model).success).toBe(false)
    expect(ibisModelDefinition.safeParse(model).success).toBe(false)
  }
})
