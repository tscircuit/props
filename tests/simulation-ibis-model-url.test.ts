import { expect, test } from "bun:test"
import { expectTypeOf } from "expect-type"
import { type SimulationIbisModelProps, simulationIbisModelProps } from "../lib"

test("IBIS declarations require a project-relative path or hosted URL", () => {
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
  expectTypeOf(bindings).not.toExtend<SimulationIbisModelProps>()
  expectTypeOf<SimulationIbisModelProps>().not.toHaveProperty("ibisModelAsset")

  const invalidModels = [
    bindings,
    { ...bindings, ibisModelAsset },
    { ...bindings, ibisModelUrl: "models/chip.ibs", ibisModelAsset },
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
      "//example.com/chip.ibs",
      "https://",
      "file:///models/chip.ibs",
      "data:text/plain,x",
    ].map((ibisModelUrl) => ({ ...bindings, ibisModelUrl })),
  ]
  for (const model of invalidModels) {
    expect(simulationIbisModelProps.safeParse(model).success).toBe(false)
  }
})
