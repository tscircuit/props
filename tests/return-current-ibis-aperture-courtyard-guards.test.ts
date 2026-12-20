import { describe, expect, test } from "bun:test"
import { courtyardCircleProps } from "lib/components/courtyard-circle"
import { courtyardPillProps } from "lib/components/courtyard-pill"
import { courtyardRectProps } from "lib/components/courtyard-rect"
import { enclosureCutoutApertureProps } from "lib/enclosure/cutout-aperture"
import { pcbReturnCurrentExcitationProps } from "lib/simulation/pcb-return-current-excitation"
import { simulationIbisModelProps } from "lib/simulation/simulation-ibis-model"

describe("pcbReturnCurrentExcitationProps validation", () => {
  const valid = {
    source: ".U1 > .OUT",
    load: ".U2 > .IN",
    ground: "net.GND",
    current: "5mA",
    returnSource: ".U2 > .GND",
    returnSink: ".U1 > .GND",
    sourceResistance: "25ohm",
    loadResistance: "100Ω",
  }

  test("rejects blank selectors and non-positive or non-finite current/resistances", () => {
    expect(
      pcbReturnCurrentExcitationProps.safeParse({ ...valid, source: "   " })
        .success,
    ).toBe(false)
    expect(
      pcbReturnCurrentExcitationProps.safeParse({ ...valid, ground: "" })
        .success,
    ).toBe(false)
    expect(
      pcbReturnCurrentExcitationProps.safeParse({ ...valid, trace: "  " })
        .success,
    ).toBe(false)
    expect(
      pcbReturnCurrentExcitationProps.safeParse({ ...valid, current: 0 })
        .success,
    ).toBe(false)
    expect(
      pcbReturnCurrentExcitationProps.safeParse({ ...valid, current: "-5mA" })
        .success,
    ).toBe(false)
    expect(
      pcbReturnCurrentExcitationProps.safeParse({
        ...valid,
        sourceResistance: 0,
      }).success,
    ).toBe(false)
    expect(
      pcbReturnCurrentExcitationProps.safeParse({
        ...valid,
        loadResistance: -50,
      }).success,
    ).toBe(false)
    expect(pcbReturnCurrentExcitationProps.safeParse(valid).success).toBe(true)
  })
})

describe("simulationIbisModelProps validation", () => {
  const valid = {
    componentRef: ".U1",
    ibisModelUrl: "models/chip.ibs",
    ibisComponentName: "DRIVER",
    ibisPinNameToPortLabel: { "1": "pin1" },
  }

  test("rejects empty or whitespace-only componentRef", () => {
    expect(
      simulationIbisModelProps.safeParse({ ...valid, componentRef: "" })
        .success,
    ).toBe(false)
    expect(
      simulationIbisModelProps.safeParse({ ...valid, componentRef: "   " })
        .success,
    ).toBe(false)
    expect(simulationIbisModelProps.safeParse(valid).success).toBe(true)
  })
})

describe("enclosureCutoutApertureProps validation", () => {
  test("rejects non-positive depth and non-finite aperture offsets or margin", () => {
    expect(
      enclosureCutoutApertureProps.safeParse({
        shape: "rect",
        width: 10,
        height: 5,
        depth: 0,
      }).success,
    ).toBe(false)
    expect(
      enclosureCutoutApertureProps.safeParse({
        shape: "rect",
        width: 10,
        height: 5,
        depth: "-2mm",
      }).success,
    ).toBe(false)
    expect(
      enclosureCutoutApertureProps.safeParse({
        shape: "circle",
        radius: 3,
        margin: Number.NaN,
      }).success,
    ).toBe(false)
    expect(
      enclosureCutoutApertureProps.safeParse({
        shape: "pill",
        width: 8,
        height: 4,
        depth: "3mm",
        margin: "0.2mm",
        widthDimensionOffset: "-1mm",
      }).success,
    ).toBe(true)
  })
})

describe("courtyard shape props validation", () => {
  test("rejects non-positive or non-finite courtyard circle, rect, and pill dimensions", () => {
    expect(courtyardCircleProps.safeParse({ radius: 0 }).success).toBe(false)
    expect(courtyardCircleProps.safeParse({ radius: -2 }).success).toBe(false)
    expect(courtyardCircleProps.safeParse({ radius: 3 }).success).toBe(true)

    expect(courtyardRectProps.safeParse({ width: 0, height: 4 }).success).toBe(
      false,
    )
    expect(courtyardRectProps.safeParse({ width: 6, height: -4 }).success).toBe(
      false,
    )
    expect(
      courtyardRectProps.safeParse({
        width: 6,
        height: 4,
        strokeWidth: -0.1,
      }).success,
    ).toBe(false)
    expect(
      courtyardRectProps.safeParse({ width: 6, height: 4, strokeWidth: 0 })
        .success,
    ).toBe(true)

    expect(
      courtyardPillProps.safeParse({ width: -6, height: 2, radius: 1 }).success,
    ).toBe(false)
    expect(
      courtyardPillProps.safeParse({ width: 6, height: 2, radius: -1 }).success,
    ).toBe(false)
    expect(
      courtyardPillProps.safeParse({ width: 6, height: 2, radius: 1 }).success,
    ).toBe(true)
  })
})
