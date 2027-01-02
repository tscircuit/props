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

test("blank or whitespace-only selectors are rejected", () => {
  for (const prop of [
    "source",
    "load",
    "ground",
    "returnSource",
    "returnSink",
    "trace",
  ] as const) {
    for (const value of ["", "   "]) {
      const parsed = pcbReturnCurrentExcitationProps.safeParse({
        ...excitation,
        [prop]: value,
      })
      expect(parsed.success).toBe(false)
      if (!parsed.success) expect(parsed.error.issues[0]!.path).toEqual([prop])
    }
  }
})

test("valid positive numeric, scientific-notation, and SI electrical values normalize cleanly", () => {
  for (const [value, expected] of [
    [0.005, 0.005],
    ["5mA", 0.005],
    ["5 mA", 0.005],
    ["+5mA", 0.005],
    ["1e-3", 0.001],
    ["250uA", 0.00025],
    ["10nA", 1e-8],
    ["1A", 1],
  ] as const) {
    const parsed = pcbReturnCurrentExcitationProps.parse({
      ...excitation,
      current: value,
    })
    expect(parsed.current).toBeCloseTo(expected, 15)
  }

  for (const [value, expected] of [
    [50, 50],
    ["25ohm", 25],
    ["100Ω", 100],
    ["1k", 1000],
    ["4.7k", 4700],
    ["1kΩ", 1000],
    ["100mohm", 0.1],
    ["1M", 1_000_000],
    ["1e3", 1000],
  ] as const) {
    const parsed = pcbReturnCurrentExcitationProps.parse({
      ...excitation,
      sourceResistance: value,
      loadResistance: value,
    })
    expect(parsed.sourceResistance).toBeCloseTo(expected, 12)
    expect(parsed.loadResistance).toBeCloseTo(expected, 12)
  }
})

test("non-positive, non-finite, malformed, blank, and wrong-unit electrical values are rejected without throwing", () => {
  for (const value of [
    0,
    "0",
    "0mA",
    -1,
    "-5mA",
    Number.POSITIVE_INFINITY,
    Number.NEGATIVE_INFINITY,
    Number.NaN,
    "Infinity",
    "1e309",
    "1e309A",
    "1e308kA",
    "",
    "   ",
    "invalid",
    "5V",
    "5ohm",
  ]) {
    const parsed = pcbReturnCurrentExcitationProps.safeParse({
      ...excitation,
      current: value,
    })
    expect(parsed.success).toBe(false)
    if (!parsed.success)
      expect(parsed.error.issues[0]!.path).toEqual(["current"])
  }

  for (const prop of ["sourceResistance", "loadResistance"] as const) {
    for (const value of [
      0,
      "0",
      "0ohm",
      -1,
      "-10ohm",
      Number.POSITIVE_INFINITY,
      Number.NEGATIVE_INFINITY,
      Number.NaN,
      "Infinity",
      "1e309",
      "1e309ohm",
      "1e308k",
      "",
      "   ",
      "abc",
      "25V",
      "10mA",
      "25mm",
    ]) {
      const parsed = pcbReturnCurrentExcitationProps.safeParse({
        ...excitation,
        [prop]: value,
      })
      expect(parsed.success).toBe(false)
      if (!parsed.success) expect(parsed.error.issues[0]!.path).toEqual([prop])
    }
  }
})
