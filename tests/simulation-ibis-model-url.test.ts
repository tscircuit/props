import { expect, test } from "bun:test"
import { expectTypeOf } from "expect-type"
import { type SimulationIbisModelProps, simulationIbisModelProps } from "../lib"

test("IBIS declarations require a project-relative URL", () => {
  const bindings = {
    componentRef: ".U1",
    ibisComponentName: "DRIVER",
    ibisPinNameToPortLabel: { "1": "DQ" },
  }
  for (const ibisModelUrl of ["models/chip.ibs", "./models/chip.ibs"]) {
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
      "https://example.com/chip.ibs",
      "file:///models/chip.ibs",
      "data:text/plain,x",
    ].map((ibisModelUrl) => ({ ...bindings, ibisModelUrl })),
  ]
  for (const model of invalidModels) {
    expect(simulationIbisModelProps.safeParse(model).success).toBe(false)
  }
})
