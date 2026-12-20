import { expect, test } from "bun:test"
import { datasheetProps as ds, type DatasheetPropsInput } from "../lib"

test("a pinout can repeat a signal name but each physical pin needs a unique number", () => {
  const pinout: DatasheetPropsInput["pinout"] = {
    caption: "Supply pins",
    pins: [
      [2, "GND", "Power", "Ground"],
      [7, "GND", "Power", "Ground"],
    ],
  }
  expect(ds.pinout.parse(pinout).pins).toEqual(pinout.pins)
  const result = ds.pinout.safeParse({
    ...pinout,
    pins: [...pinout.pins, [2, "EN", "Input", "Enable"]],
  })
  expect(result.error?.issues[0]?.path).toEqual(["pins", 2, 0])
})

test("plot ticks must increase and respect an explicit domain, including its endpoints", () => {
  const plot: DatasheetPropsInput["plot"] = {
    caption: "Response",
    xAxis: { label: "Time", ticks: [0, 0.5, 1], domain: [0, 1] },
    yAxis: { label: "Voltage", ticks: [-1, 1] },
    series: [
      {
        name: "V",
        points: [
          [0, -1],
          [1, 1],
        ],
      },
    ],
  }
  expect(ds.plot.parse(plot)).toEqual(plot)
  for (const ticks of [
    [0, 0],
    [1, 0],
    [-1, 0],
    [0, 2],
  ]) {
    const result = ds.plot.safeParse({
      ...plot,
      xAxis: { ...plot.xAxis, ticks },
    })
    expect(result.error?.issues[0]?.path.slice(0, 2)).toEqual([
      "xAxis",
      "ticks",
    ])
  }
  const result = ds.plot.safeParse({
    ...plot,
    yAxis: { label: "Voltage", ticks: [1, 0] },
  })
  expect(result.error?.issues[0]?.path).toEqual(["yAxis", "ticks", 1])
})
