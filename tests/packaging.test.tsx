import { expect, test } from "bun:test"
import { expectTypeOf } from "expect-type"
import {
  packagingProps,
  type PackagingBoxProps,
  type PackagingFoamInsertProps,
  type PackagingItemProps,
} from "lib"
import { createElement } from "react"

const child = createElement("packaging.item", { name: "motor" })
const box = {
  name: " mailer ",
  innerWidth: "9in",
  innerHeight: "8 in",
  innerDepth: "5IN",
  children: child,
} satisfies PackagingBoxProps

test("a standalone box normalizes inside dimensions and preserves its JSX children", () => {
  const result = packagingProps.box.parse(box)
  expect(result.name).toBe("mailer")
  expect(result.innerWidth).toBeCloseTo(228.6)
  expect(result.innerHeight).toBeCloseTo(203.2)
  expect(result.innerDepth).toBeCloseTo(127)
  expect(result.sideClearance).toBe(0)
  expect(result.lidClearance).toBe(0)
  expect(result.children).toBe(child)
  const withGaps = packagingProps.box.parse({
    ...box,
    sideClearance: "0.15cm",
    lidClearance: "1.4mm",
  })
  expect(withGaps.sideClearance).toBeCloseTo(1.5)
  expect(withGaps.lidClearance).toBeCloseTo(1.4)
})

test("invalid sizes, gaps and missing children fail early", () => {
  for (const props of [
    { name: " " },
    { innerDepth: Infinity },
    { innerWidth: 0 },
    { innerHeight: "9ink" },
    { innerDepth: "1s" },
    { innerWidth: "" },
    { innerWidth: "1e999" },
    { sideClearance: -1 },
    { sideClearance: "4in" },
    { lidClearance: "5in" },
    { children: undefined },
    { children: [null, false, []] },
    { children: [child, {}] },
  ]) {
    expect(packagingProps.box.safeParse({ ...box, ...props }).success).toBe(
      false,
    )
  }
})

const size = { x: 12, y: "1.2cm", z: "1e1" }
test("measured and referenced items require an explicit per-side clearance", () => {
  const measured = {
    name: " motor ",
    size,
    clearance: 0,
  } satisfies PackagingItemProps
  expect(packagingProps.item.parse(measured)).toEqual({
    name: "motor",
    quantity: 1,
    size: { x: 12, y: 12, z: 10 },
    clearance: 0,
  })
  expect(
    packagingProps.item.parse({
      name: "case",
      productId: " case-v2 ",
      quantity: 2,
      partRef: " .unit > .case ",
      clearance: "1mm",
    }),
  ).toEqual({
    name: "case",
    productId: "case-v2",
    quantity: 2,
    partRef: ".unit > .case",
    clearance: 1,
  })
})

test("pocket dimensions and imported clearance meshes already include allowance", () => {
  expect(packagingProps.item.parse({ name: "pair", pocketSize: size })).toEqual(
    {
      name: "pair",
      quantity: 1,
      pocketSize: { x: 12, y: 12, z: 10 },
    },
  )
  expect(
    packagingProps.item.parse({
      name: "motor",
      clearanceModelUrl: { default: "./motor.stl" },
    }),
  ).toEqual({ name: "motor", quantity: 1, clearanceModelUrl: "./motor.stl" })
})

test("item shape choices are exclusive in both TSX and Zod", () => {
  expectTypeOf<{
    name: string
    size: typeof size
  }>().not.toMatchTypeOf<PackagingItemProps>()
  expectTypeOf<{
    name: string
    pocketSize: typeof size
    clearance: number
  }>().not.toMatchTypeOf<PackagingItemProps>()
  for (const props of [
    {},
    { size },
    { partRef: ".case" },
    { size, clearance: -1 },
    { size, clearance: 0, partRef: ".case" },
    { pocketSize: size, clearance: 0 },
    { pocketSize: size, clearanceModelUrl: "motor.stl" },
    { clearanceModelUrl: "a.stl", clearance: 0 },
    { clearanceModelUrl: " " },
    { partRef: " ", clearance: 0 },
    { pocketSize: { ...size, x: 0 } },
    { pocketSize: { x: 1, y: 1 } },
    { pocketSize: size, productId: " " },
    ...[0, -1, 1.5, Infinity, Number.MAX_SAFE_INTEGER + 1].map((quantity) => ({
      quantity,
      pocketSize: size,
    })),
  ]) {
    expect(
      packagingProps.item.safeParse({ name: "motor", ...props }).success,
    ).toBe(false)
  }
})

test("an insert can stack pocketed layers and uncut pads in declaration order", () => {
  const children = (["top", "bottom", "none"] as const).map((pocketFace) => {
    const layer = packagingProps.foamlayer.parse({
      name: pocketFace,
      thickness: "6.28cm",
      pocketFace,
    })
    expect(layer.thickness).toBeCloseTo(62.8)
    return createElement("packaging.foamlayer", layer)
  })
  const insert = packagingProps.foaminsert.parse({
    name: "foam",
    children: [false, children],
  })
  expect(insert.children).toEqual([false, children])
  for (const props of [
    {},
    { pocketFace: "both" },
    { pocketFace: "top", thickness: 0 },
    { mode: "matched", pocketFace: "top" },
  ]) {
    expect(
      packagingProps.foamlayer.safeParse({
        name: "lower",
        thickness: 1,
        ...props,
      }).success,
    ).toBe(false)
  }
})

const design = {
  id: "belt-kit",
  insertSize: { x: 225.6, y: 200.2, z: 125.6 },
  contents: [{ productId: "motor", quantity: 2 }],
  parts: {
    upper: {
      modelUrl: "./upper.stl",
      packedRotation: { x: "180deg" },
      packedPosition: { x: "-2mm", y: 200.2, z: "12.56cm" },
      regions: { floor: { modelUrl: "./floor.stl", required: true } },
    },
  },
}

test("a fixed design preserves named solids, packed poses and modifier volumes", () => {
  const props = { name: "foam", design } satisfies PackagingFoamInsertProps
  const part = packagingProps.foaminsert.parse(props).design?.parts.upper
  expect(part?.packedRotation).toEqual({ x: 180 })
  expect(part?.packedPosition?.x).toBe(-2)
  expect(part?.packedPosition?.z).toBeCloseTo(125.6)
  expect(part?.regions?.floor).toEqual(design.parts.upper.regions.floor)
})

test("a fixed insert needs contents and named geometry and excludes generated layers", () => {
  const insert = packagingProps.foaminsert
  expectTypeOf<{
    name: string
    design: typeof design
    children: typeof child
  }>().not.toMatchTypeOf<PackagingFoamInsertProps>()
  for (const props of [
    {},
    { children: [] },
    { design, children: child },
    { children: child, mode: "matched" },
  ]) {
    expect(insert.safeParse({ name: "foam", ...props }).success).toBe(false)
  }
  for (const changes of [
    { contents: [] },
    { contents: [{ productId: "motor", quantity: 0 }] },
    { parts: {} },
    { parts: { " ": { modelUrl: "x.stl" } } },
    { parts: { lower: { modelUrl: "" } } },
    {
      parts: { upper: { ...design.parts.upper, packedRotation: { z: "bad" } } },
    },
    {
      parts: {
        upper: {
          ...design.parts.upper,
          regions: { floor: { required: true } },
        },
      },
    },
  ]) {
    expect(
      insert.safeParse({ name: "foam", design: { ...design, ...changes } })
        .success,
    ).toBe(false)
  }
})
