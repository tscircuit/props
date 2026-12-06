import { expect, test } from "bun:test"
import { expectTypeOf } from "expect-type"
import { createElement } from "react"
import type { z } from "zod"
import {
  datasheetHeaderProps,
  datasheetProps as ds,
  type DatasheetProps,
  type DatasheetPropsInput,
} from "../lib"

const document: DatasheetPropsInput["document"] = {
  part: "NE555",
  title: "Timer",
  revision: "A",
  date: "2026-12-05",
}

test("the declared author and parsed types match every validator in both directions", () => {
  type SchemaInputs = { [K in keyof typeof ds]: z.input<(typeof ds)[K]> }
  type SchemaOutputs = { [K in keyof typeof ds]: z.output<(typeof ds)[K]> }
  type ElementKeys<T> = { -readonly [K in keyof T]: keyof T[K] }
  expectTypeOf<ElementKeys<DatasheetPropsInput>>().toEqualTypeOf<
    ElementKeys<SchemaInputs>
  >()
  expectTypeOf<DatasheetPropsInput>().toMatchTypeOf<SchemaInputs>()
  expectTypeOf<SchemaInputs>().toMatchTypeOf<DatasheetPropsInput>()
  expectTypeOf<DatasheetProps>().toMatchTypeOf<SchemaOutputs>()
  expectTypeOf<SchemaOutputs>().toMatchTypeOf<DatasheetProps>()
})

test("document defaults are unbranded and the author controls the header", () => {
  expect(ds.document.parse(document)).toEqual({
    ...document,
    paperSize: "letter",
    sectionNumbering: "decimal",
  })
  const logo = {
    src: "./tscircuit.svg",
    alt: "tscircuit",
    href: "https://tscircuit.com",
  }
  expect(ds.document.parse({ ...document, logo }).logo).toEqual(logo)
  expectTypeOf<DatasheetPropsInput["document"]>().not.toHaveProperty("theme")
  expect(
    ds.document.safeParse({ ...document, date: "2026-02-30" }).success,
  ).toBe(false)
  expect(
    ds.document.safeParse({ ...document, revision: undefined }).success,
  ).toBe(false)
  expect(
    ds.document.safeParse({ ...document, logo: { src: "x" } }).success,
  ).toBe(false)
})

test("paperSize sets the document default and permits a per-page landscape override", () => {
  expect(ds.document.parse({ ...document, paperSize: "a4" }).paperSize).toBe(
    "a4",
  )
  expect(ds.page.parse({}).paperSize).toBeUndefined()
  expect(ds.page.parse({ paperSize: "a4_landscape" }).paperSize).toBe(
    "a4_landscape",
  )
  expect(
    ds.document.safeParse({ ...document, paperSize: "a4_landscape" }).success,
  ).toBe(false)
  expect(ds.page.safeParse({ paperSize: "letterhead" }).success).toBe(false)
  expectTypeOf<DatasheetPropsInput["page"]>().not.toHaveProperty("paper")
})

test("a schematic takes native children directly and leaves chip presentation to its children", () => {
  const children = [
    createElement("chip", { name: "U1" }),
    createElement("resistor", { name: "R1", resistance: "10k" }),
  ]
  const plain = { children, alt: "U1 and R1" }
  type Schematic = DatasheetPropsInput["schematic"]
  expectTypeOf<Schematic>().not.toHaveProperty("appearance")
  expectTypeOf<Schematic>().not.toHaveProperty("layout")
  expectTypeOf<Schematic>().not.toHaveProperty("internalSchematicGroupByChip")
  expectTypeOf<Schematic>().not.toHaveProperty("packageOutlineStyle")
  expectTypeOf<Schematic>().not.toHaveProperty("combineEquivalentPins")
  expectTypeOf<Schematic>().not.toHaveProperty("pinStates")
  expect(ds.schematic.parse(plain).children).toBe(children)
  expect(
    ds.schematic.safeParse({ ...plain, children: undefined }).success,
  ).toBe(false)
  expect(ds.image.parse({ src: "board.svg", alt: "Board outline" }).size).toBe(
    "regular",
  )
})

test("a pinstate child labels both levels at a pin and optionally colors the step", () => {
  const state: DatasheetPropsInput["pinstate"] = {
    pin: "U1.PR1",
    lowLabel: "VIN2",
    highLabel: "VIN1",
  }
  expect(ds.pinstate.parse(state)).toEqual(state)
  for (const color of ["#b22222", "navy", "rgb(12 34 56)"]) {
    expect(ds.pinstate.parse({ ...state, color }).color).toBe(color)
  }
  for (const patch of [
    { pin: "" },
    { lowLabel: undefined },
    { highLabel: " " },
    { color: " " },
    { color: 42 },
  ]) {
    expect(ds.pinstate.safeParse({ ...state, ...patch }).success).toBe(false)
  }
})

test("an equation preserves its LaTeX source and has a separate accessible description", () => {
  const equation: DatasheetPropsInput["equation"] = {
    latex: String.raw`I = \frac{V}{R}\ `,
    alt: "Voltage divided by resistance",
  }
  expect(ds.equation.parse(equation)).toEqual(equation)
  expectTypeOf<DatasheetPropsInput["equation"]>().not.toHaveProperty("tex")
  for (const patch of [{ latex: "  " }, { latex: 10 }, { alt: "" }])
    expect(ds.equation.safeParse({ ...equation, ...patch }).success).toBe(false)
})

test("tables validate authored rows, groups and widths", () => {
  const table: DatasheetPropsInput["table"] = {
    caption: "Selected pins",
    showTableNumber: false,
    testConditions: "VCC = 5 V",
    columns: ["Pin", "Name"],
    rows: [
      [1, "GND"],
      [4, "RESET"],
    ],
    groups: [{ title: "Pins", span: 2 }],
    rowGroups: [{ start: 0, title: "Inputs" }],
  }
  expect(ds.table.parse(table)).toEqual(table)
  expect(ds.table.parse({ columns: ["Pin"], rows: [[4]] })).toEqual({
    columns: ["Pin"],
    rows: [[4]],
  })
  for (const patch of [
    { showTableNumber: "false" },
    { testConditions: " " },
    { rows: [[1]] },
    { widths: [10] },
    { groups: [{ title: "Pins", span: 1 }] },
    { rowGroups: [{ start: 2, title: "Inputs" }] },
    { mergeColumns: ["Other"] },
  ])
    expect(ds.table.safeParse({ ...table, ...patch }).success).toBe(false)
})

test("flow, positioned figures, references and plots accept author-level data", () => {
  expect(ds.contents.parse({}).depth).toBe(2)
  expect(ds.section.parse({ title: "Setup" }).start).toBe("flow")
  const region = { minX: 40, minY: 80, width: 240 }
  expect(ds.region.parse(region)).toEqual(region)
  expect(ds.header).toBe(datasheetHeaderProps)
  expect(ds.header.parse({ title: "Example", region }).region).toEqual(region)
  expect(ds.region.parse({ minY: 0 })).toEqual({ minY: 0 })
  expect(ds.region.safeParse({ x: 40, y: 80 }).success).toBe(false)
  expect(
    ds.header.safeParse({ title: "Example", region: { minX: 40 } }).success,
  ).toBe(false)
  expect(ds.region.safeParse({ minX: -1, minY: 80 }).success).toBe(false)
  const ref = createElement("span", null, "Figure 1")
  expect(ds.p.parse({ children: ref }).children).toBe(ref)
  expect(ds.ref.parse({ to: "reset" })).toEqual({ to: "reset" })
  expect(
    ds.pinout.parse({
      caption: "Pins",
      pins: [
        [1, "A", "I", "Input"],
        [2, "B", "O", "Output"],
      ],
    }).showTable,
  ).toBe(true)
  const plot = {
    caption: "Sweep",
    xAxis: { label: "Input" },
    yAxis: { label: "Output" },
    series: [
      {
        name: "A",
        points: [
          [0, 0],
          [1, 2],
        ],
      },
    ],
  }
  expect(ds.plot.parse(plot).xAxis.domain).toBeUndefined()
  expect(
    ds.plot.safeParse({ ...plot, xAxis: undefined, x: plot.xAxis }).success,
  ).toBe(false)
  expect(
    ds.plot.safeParse({ ...plot, yAxis: undefined, y: plot.yAxis }).success,
  ).toBe(false)
  for (const legend of ["top_left", "top_right"] as const)
    expect(ds.plot.parse({ ...plot, legend }).legend).toBe(legend)
  expect(ds.plot.safeParse({ ...plot, legend: "top-right" }).success).toBe(
    false,
  )
  expect(
    ds.plot.safeParse({ ...plot, xAxis: { label: "Input", domain: [1, 0] } })
      .success,
  ).toBe(false)
})
