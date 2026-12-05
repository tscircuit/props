import { expect, test } from "bun:test"
import { createElement } from "react"
import { datasheetsProps as ds, type DatasheetsPropsInput } from "../lib"

const document: DatasheetsPropsInput["document"] = {
  part: "NE555",
  title: "Timer",
  revision: "A",
  date: "2026-12-05",
}

test("document defaults are unbranded and the author controls the header", () => {
  expect(ds.document.parse(document)).toEqual({
    ...document,
    paper: "letter",
    theme: "technical",
    sectionNumbering: "decimal",
  })
  const logo = {
    src: "./tscircuit.svg",
    alt: "tscircuit",
    href: "https://tscircuit.com",
  }
  expect(
    ds.document.parse({ ...document, logo, theme: "tscircuit" }).logo,
  ).toEqual(logo)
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

test("native schematic children pass through, with explicit print layout options", () => {
  const children = [
    createElement("chip", { name: "U1" }),
    createElement("resistor", { name: "R1", resistance: "10k" }),
  ]
  const print: DatasheetsPropsInput["schematic"] = {
    appearance: "print",
    children,
    alt: "U1 and R1",
    expand: { U1: "internals" },
    packageOutline: "pins",
  }
  expect(ds.schematic.parse(print).children).toBe(children)
  expect(ds.schematic.safeParse({ ...print, layout: "native" }).success).toBe(
    false,
  )
  expect(ds.schematic.safeParse({ ...print, expand: undefined }).success).toBe(
    false,
  )
  expect(
    ds.schematic.safeParse({ ...print, children: undefined }).success,
  ).toBe(false)
  expect(ds.image.parse({ src: "board.svg", alt: "Board outline" }).size).toBe(
    "regular",
  )
})

test("tables validate authored rows, groups and widths", () => {
  const table: DatasheetsPropsInput["table"] = {
    columns: ["Pin", "Name"],
    rows: [
      [1, "GND"],
      [4, "RESET"],
    ],
    groups: [{ title: "Pins", span: 2 }],
    rowGroups: [{ start: 0, title: "Inputs" }],
  }
  expect(ds.table.parse(table)).toEqual(table)
  for (const patch of [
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
  const region = { x: 40, y: 80, width: 240 }
  expect(ds.region.parse(region)).toEqual(region)
  expect(ds.header.parse({ title: "Example", region }).region).toEqual(region)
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
    x: { label: "Input" },
    y: { label: "Output" },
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
  expect(ds.plot.parse(plot).x.domain).toBeUndefined()
  expect(
    ds.plot.safeParse({ ...plot, x: { label: "Input", domain: [1, 0] } })
      .success,
  ).toBe(false)
})
