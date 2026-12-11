import { expect, test } from "bun:test"
import { expectTypeOf } from "expect-type"
import {
  pcbReturnCurrentExcitationProps,
  pcbReturnCurrentSimulationProps,
  type PcbReturnCurrentExcitationProps,
  type PcbReturnCurrentSimulationProps,
  simulationProps,
} from "lib/index"

const excitation: PcbReturnCurrentExcitationProps = {
  source: ".U1 > .OUT",
  load: ".U2 > .IN",
  ground: "net.GND",
  current: "5mA",
  returnSource: ".U2 > .GND",
  returnSink: ".U1 > .GND",
  sourceResistance: "25ohm",
  loadResistance: "100Ω",
}

test("pending experiment and explicit terminal props are exported and normalize to SI", () => {
  const simulation: PcbReturnCurrentSimulationProps = {
    name: " DDR data ",
    children: ["nested excitation"],
  }
  expect(simulationProps.pcbreturncurrentsimulation.parse(simulation)).toEqual({
    name: "DDR data",
    children: ["nested excitation"],
  })
  expect(pcbReturnCurrentSimulationProps.parse({})).toEqual({})
  const parsed = simulationProps.pcbreturncurrentexcitation.parse({
    ...excitation,
    name: " D13 ",
    source: " .U1 > .OUT ",
    trace: " .D13 ",
    returnSourceLayer: { name: "bottom" },
    returnSinkLayer: "top",
  })
  expect(parsed).toEqual({
    ...excitation,
    name: "D13",
    source: ".U1 > .OUT",
    current: 0.005,
    sourceResistance: 25,
    loadResistance: 100,
    trace: ".D13",
    returnSourceLayer: "bottom",
    returnSinkLayer: "top",
  })
  expectTypeOf(parsed.current).toEqualTypeOf<number>()
  expectTypeOf(parsed.sourceResistance).toEqualTypeOf<number>()
  expectTypeOf(parsed.loadResistance).toEqualTypeOf<number>()
  expect(simulationProps.pcbreturncurrentsimulation).toBe(
    pcbReturnCurrentSimulationProps,
  )
  expect(simulationProps.pcbreturncurrentexcitation).toBe(
    pcbReturnCurrentExcitationProps,
  )
})

test("missing electrical values or return terminals never receive defaults", () => {
  for (const prop of [
    "source",
    "load",
    "ground",
    "current",
    "returnSource",
    "returnSink",
    "sourceResistance",
    "loadResistance",
  ] as const) {
    const input = { ...excitation }
    delete (input as Partial<PcbReturnCurrentExcitationProps>)[prop]
    const parsed = pcbReturnCurrentExcitationProps.safeParse(input)
    expect(parsed.success).toBe(false)
    if (!parsed.success) expect(parsed.error.issues[0]!.path).toEqual([prop])
  }
})

test("unsupported layer names fail instead of guessing contacts", () => {
  for (const returnSourceLayer of ["front", "inner9", { name: "outer" }])
    expect(
      pcbReturnCurrentExcitationProps.safeParse({
        ...excitation,
        returnSourceLayer,
      }).success,
    ).toBe(false)
})
