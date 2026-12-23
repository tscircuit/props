import { expect, test } from "bun:test"
import { expectTypeOf } from "expect-type"
import {
  manufacturingProps,
  type ManufacturingFdmModifierProps,
  type ManufacturingFdmPlateProps,
  platformConfig,
  projectConfig,
  type ResolvedFdmPlate,
  type SlicerEngine,
} from "lib"
import { createElement } from "react"

const { fdm } = manufacturingProps
const profile = { printer: "p1s-0.4", filament: "petg", process: "housing" }
const plate = { name: "case", profile }
const partRef = ".unit > .housing"
const child = createElement("manufacturing.fdm.part", { partRef })

test("a plate accepts one selector or child instances and preserves host preset names", () => {
  const single = { ...plate, partRef } satisfies ManufacturingFdmPlateProps
  expect(fdm.plate.parse(single)).toEqual(single)
  const multi = {
    ...plate,
    slicerEngine: " custom ",
    children: [child, child],
  } satisfies ManufacturingFdmPlateProps
  const result = fdm.plate.parse(multi)
  expect(result.slicerEngine).toBe("custom")
  expect(result.children).toBe(multi.children)
})

test("ambiguous or empty plates and incomplete profiles fail", () => {
  expectTypeOf<
    typeof plate & { partRef: string; children: typeof child }
  >().not.toMatchTypeOf<ManufacturingFdmPlateProps>()
  for (const props of [
    {},
    { children: [] },
    { partRef, children: child },
    { partRef: " " },
    { partRef, slicerEngine: " " },
    { partRef, profile: "petg" },
    { partRef, profile: { ...profile, process: " " } },
    { partRef, profile: { printer: "p1s", process: "case" } },
    { partRef, plateRotation: 90 },
  ]) {
    expect(fdm.plate.safeParse({ ...plate, ...props }).success).toBe(false)
  }
})

test("a part can override settings and rotate independently from its packed pose", () => {
  expect(fdm.part.parse({ partRef })).toEqual({ partRef })
  const children = createElement("manufacturing.fdm.modifier", {
    regionRef: ".floor",
    wallLoops: 1,
  })
  const result = fdm.part.parse({
    partRef,
    plateRotation: "78deg cw",
    infillDensity: "7.1%",
    infillPattern: "grid",
    outerWallSpeed: 87.5,
    children,
  })
  expect(result).toMatchObject({
    partRef,
    plateRotation: -78,
    infillDensity: 7.1,
    infillPattern: "grid",
    outerWallSpeed: 87.5,
  })
  expect(result.children).toBe(children)
})

test("a region preserves explicit zero overrides and normalizes mm/s", () => {
  const floor = {
    regionRef: ".floor",
    wallLoops: 1,
    infillDensity: "0%",
    seamGap: "0%",
    outerWallSpeed: "87.5mm/s",
  } satisfies ManufacturingFdmModifierProps
  expect(fdm.modifier.parse(floor)).toEqual({
    regionRef: ".floor",
    wallLoops: 1,
    infillDensity: 0,
    seamGap: 0,
    outerWallSpeed: 87.5,
  })
  expect(
    fdm.modifier.parse({ regionRef: ".floor", wallLoops: 0 }).wallLoops,
  ).toBe(0)
  expect(
    fdm.modifier.parse({ regionRef: ".tip", infillDensity: "100%" })
      .infillDensity,
  ).toBe(100)
})

test("invalid settings and modifiers without overrides fail", () => {
  for (const props of [
    { partRef: " " },
    { plateRotation: Infinity },
    { plateRotation: "78mm" },
    { wallLoops: -1 },
    { wallLoops: 1.5 },
    { seamGap: "-1%" },
    { infillDensity: "101%" },
    { infillDensity: 0.1 },
    { infillDensity: "7.1" },
    { infillPattern: " " },
    { outerWallSpeed: 0 },
    { outerWallSpeed: Infinity },
    { outerWallSpeed: "2m/s" },
    { outerWallSpeed: "87.5" },
    { wallLoop: 1 },
  ]) {
    expect(fdm.part.safeParse({ partRef, ...props }).success).toBe(false)
  }
  for (const props of [
    {},
    { regionRef: " ", wallLoops: 1 },
    { wallLoops: undefined },
    { plateRotation: 90 },
    { seamGap: "101%" },
  ]) {
    expect(
      fdm.modifier.safeParse({ regionRef: ".floor", ...props }).success,
    ).toBe(false)
  }
})

test("platform parsing preserves engine instances and project config only carries a name", async () => {
  class ExampleSlicer implements SlicerEngine {
    version = "1"
    capabilities = { belt: true, modifierVolumes: true, multiMaterial: false }
    calls = 0
    async slice(plate: ResolvedFdmPlate) {
      this.calls++
      return { artifacts: [], warnings: [plate.name] }
    }
  }
  const engine = new ExampleSlicer()
  const config = {
    defaultSlicerEngine: " shop ",
    slicerEngineMap: { shop: engine },
  }
  const host = platformConfig.parse(config)
  expect(host.defaultSlicerEngine).toBe("shop")
  expect(host.slicerEngineMap?.shop).toBe(engine)
  expect(projectConfig.parse(config)).toEqual({ defaultSlicerEngine: "shop" })
  expect(platformConfig.parse({})).not.toHaveProperty("defaultSlicerEngine")
  expect(engine.calls).toBe(0)
  const sliced = await host.slicerEngineMap?.shop?.slice({
    ...plate,
    parts: [{ partRef, meshes: [{ stl: new Uint8Array() }], modifiers: [] }],
  })
  expect(sliced?.warnings).toEqual(["case"])
  expect(engine.calls).toBe(1)
})

test("reject empty engine names and malformed host adapters", () => {
  const engine = {
    version: "1",
    capabilities: { belt: false, modifierVolumes: true, multiMaterial: true },
    slice: async () => ({ artifacts: [], warnings: [] }),
  }
  expect(projectConfig.safeParse({ defaultSlicerEngine: " " }).success).toBe(
    false,
  )
  for (const map of [
    { " shop ": engine },
    { shop: { ...engine, version: "" } },
    { shop: { ...engine, slice: "run" } },
    { shop: { ...engine, capabilities: { belt: false } } },
    { shop: null },
  ]) {
    expect(platformConfig.safeParse({ slicerEngineMap: map }).success).toBe(
      false,
    )
  }
})
