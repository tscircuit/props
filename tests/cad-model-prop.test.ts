import { expect, test } from "bun:test"
import { cadModelProp } from "../lib/common/cadModel"
import { chipProps } from "../lib/components/chip"

test("cadModel accepts a Footprinter string as the procedural model", () => {
  expect(cadModelProp.parse("soic8")).toBe("soic8")
  expect(() => cadModelProp.parse("")).toThrow()

  const parsedChip = chipProps.parse({
    name: "U1",
    cadModel: "soic8",
  })

  expect(parsedChip.cadModel).toBe("soic8")
})

test("cadModel preserves wrlUrl and jscad when stepUrl is also provided", () => {
  const wrlWithStep = cadModelProp.parse({
    wrlUrl: "https://example.com/model.wrl",
    stepUrl: "https://example.com/model.step",
  })
  expect(wrlWithStep).toEqual({
    wrlUrl: "https://example.com/model.wrl",
    stepUrl: "https://example.com/model.step",
  })

  const jscadWithStep = cadModelProp.parse({
    jscad: { type: "cube", size: 1 },
    stepUrl: "https://example.com/model.step",
  })
  expect(jscadWithStep).toEqual({
    jscad: { type: "cube", size: 1 },
    stepUrl: "https://example.com/model.step",
  })
})
