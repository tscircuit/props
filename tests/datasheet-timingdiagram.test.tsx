import { expect, test } from "bun:test"
import { createElement } from "react"
import {
  datasheetProps as ds,
  type DatasheetTimingDiagramAnalogWaveformProps,
  datasheetTimingDiagramAnalogWaveformProps,
} from "../lib"

test("the analog waveform validator belongs to the diagram", () => {
  const waveform = ds.timingdiagram.analogwaveform
  expect(waveform).toBe(datasheetTimingDiagramAnalogWaveformProps)
  const samples: DatasheetTimingDiagramAnalogWaveformProps = {
    name: "VOUT",
    range: [0, 3.3],
    points: [
      [0, 0],
      [12, 3.3],
    ],
  }
  expect(waveform.parse(samples)).toEqual(samples)
  for (const points of [
    [[1, 1]],
    [
      [0, 0],
      [0, 1],
    ],
    [[0, 4]],
  ]) {
    expect(waveform.safeParse({ ...samples, points }).success).toBe(false)
  }
  expect(waveform.safeParse({ ...samples, range: [3.3, 0] }).success).toBe(
    false,
  )
})

test("relative and calibrated diagrams preserve their children and use explicit time units", () => {
  const child = createElement("waveform")
  const base = { name: "startup", children: child }
  expect(ds.timingdiagram.parse({ ...base, timeUnit: "%" }).children).toBe(
    child,
  )
  expect(
    ds.timingdiagram.parse({ ...base, timeUnit: "us", duration: 20 }).duration,
  ).toBe(20)
  expect(
    ds.timingdiagram.safeParse({ ...base, timeUnit: "%", duration: 20 })
      .success,
  ).toBe(false)
  expect(ds.timingdiagram.safeParse({ ...base, timeUnit: "us" }).success).toBe(
    false,
  )
})
