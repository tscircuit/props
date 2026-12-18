import { expect, test } from "bun:test"
import type { RelativeRouteLength } from "lib/common/routeLength"
import { busProps, type BusProps } from "lib/components/bus"
import {
  differentialPairProps,
  type DifferentialPairProps,
} from "lib/components/differentialpair"

test("bus directly expresses matching, width-relative spacing and impedance range", () => {
  const raw = {
    name: "DATA0",
    connections: ["DQ0", "DQ1", "DM0"],
    lengthMatchTo: ".DQS0",
    maxLengthSkew: "25mil",
    maxLength: { reference: "longest_manhattan" },
    targetImpedanceMin: "50ohm",
    targetImpedanceMax: "75ohm",
    pcbTraceSpacing: "3w",
    pcbSpacingToOtherSignals: "4w",
  } satisfies BusProps
  expect(busProps.parse(raw)).toEqual({
    ...raw,
    maxLengthSkew: 0.635,
    targetImpedanceMin: 50,
    targetImpedanceMax: 75,
    pcbTraceSpacing: { widthMultiplier: 3 },
    pcbSpacingToOtherSignals: { widthMultiplier: 4 },
  })
  expect(
    differentialPairProps.parse({
      positiveConnection: "P",
      negativeConnection: "N",
      pcbSpacingToOtherSignals: "4w",
    }),
  ).toMatchObject({
    pcbSpacingToOtherSignals: { widthMultiplier: 4 },
  })
})

test("command bus and clock pair share one length expression without a third element", () => {
  const targetLength = {
    reference: "longest_manhattan",
    of: [".COMMANDS", ".CLOCK"],
    offset: "300mil",
  } satisfies RelativeRouteLength
  const target = targetLength
  const bus = {
    name: "COMMANDS",
    connections: ["A0", "A1", "CS"],
    targetLength: target,
    lengthTolerance: "50mil",
  } satisfies BusProps
  const pair = {
    name: "CLOCK",
    positiveConnection: "CK_P",
    negativeConnection: "CK_N",
    targetLength: target,
    lengthTolerance: "50mil",
    maxLengthSkew: "5mil",
    targetDifferentialImpedance: "125±25ohm",
    pcbTraceGap: "0.12mm",
  } satisfies DifferentialPairProps
  const parsedBus = busProps.parse(bus),
    parsedPair = differentialPairProps.parse(pair)
  expect(parsedBus.targetLength).toEqual({ ...target, offset: 7.62 })
  expect(parsedPair.targetLength).toEqual(parsedBus.targetLength)
  expect(parsedPair.lengthTolerance).toBe(1.27)
  expect(parsedPair.maxLengthSkew).toBe(0.127)
  expect(parsedPair).toMatchObject({
    targetDifferentialImpedance: 125,
    targetDifferentialImpedanceMin: 100,
    targetDifferentialImpedanceMax: 150,
  })
  expect(parsedPair.pcbTraceGap).toBe(0.12)
})

test("existing scalar impedance and absolute lengths stay scalar after unit normalization", () => {
  expect(
    busProps.parse({
      connections: ["A"],
      targetImpedance: "60ohm",
      minLength: "10mm",
      maxLength: "20mm",
      pcbTraceSpacing: "0.3mm",
    }),
  ).toEqual({
    connections: ["A"],
    targetImpedance: 60,
    minLength: 10,
    maxLength: 20,
    pcbTraceSpacing: 0.3,
  })
  expect(
    differentialPairProps.parse({
      positiveConnection: "P",
      negativeConnection: "N",
      targetDifferentialImpedance: 120,
    }).targetDifferentialImpedance,
  ).toBe(120)
  expect(busProps.parse({ connections: ["A"] })).toEqual({ connections: ["A"] })
})

test("relative offsets stay explicit, including negative offsets and reordered equivalent references", () => {
  const raw = {
    connections: ["A"],
    minLength: {
      reference: "longest_manhattan",
      of: [".A", ".B"],
      offset: "-5mil",
    },
    maxLength: { reference: "longest_manhattan", of: [".B", ".A"], offset: 0 },
  } satisfies BusProps
  expect(busProps.parse(raw).minLength).toEqual({
    ...raw.minLength,
    offset: -0.127,
  })
  expect(
    busProps.safeParse({ ...raw, minLength: { ...raw.minLength, offset: 1 } })
      .success,
  ).toBe(false)
})

test("rejects incomplete relationships, impossible bounds and malformed width multiples", () => {
  const invalid = [
    { lengthMatchTo: ".STROBE" },
    { lengthMatchTo: [], maxLengthSkew: 0.1 },
    { minLength: 20, maxLength: 10 },
    { maxLength: -1 },
    { maxLength: Infinity },
    { targetLength: 20 },
    { lengthTolerance: 0.5 },
    { targetLength: 20, lengthTolerance: -1 },
    { targetLength: 20, lengthTolerance: 0.1, maxLength: 10 },
    { maxLength: { reference: "longest_manhattan", of: [] } },
    { maxLength: { reference: "unknown" } },
    { maxLength: { reference: "longest_manhattan", offset: NaN } },
    { targetImpedance: { min: 75, max: 50 } },
    { targetImpedance: { min: 0, max: 75 } },
    { pcbTraceSpacing: "0w" },
    { pcbTraceSpacing: "-3w" },
    { pcbTraceSpacing: "Infinityw" },
    { pcbTraceSpacing: "1e309w" },
    { pcbTraceSpacing: NaN },
  ]
  for (const props of invalid)
    expect(busProps.safeParse({ connections: ["A"], ...props }).success).toBe(
      false,
    )
  expect(
    differentialPairProps.safeParse({
      positiveConnection: "P",
      negativeConnection: "N",
      targetDifferentialImpedance: { min: 150, max: 100 },
    }).success,
  ).toBe(false)
})

test("spacing props keep XML-friendly author input and leave width evaluation to geometry", () => {
  const parsed = busProps.parse({
    connections: ["A"],
    pcbTraceSpacing: "3w",
    pcbSpacingToOtherSignals: "0.2mm",
  })
  expect(parsed.pcbTraceSpacing).toEqual({ widthMultiplier: 3 })
  expect(parsed.pcbSpacingToOtherSignals).toBe(0.2)
})

test("a length tolerance window may touch an inclusive route bound", () => {
  const bus = {
    connections: ["A"],
    targetLength: "8.2mm",
    lengthTolerance: "0.1mm",
  }
  expect(busProps.safeParse({ ...bus, minLength: "8.3mm" }).success).toBe(true)
  expect(busProps.safeParse({ ...bus, minLength: "8.300001mm" }).success).toBe(
    false,
  )

  const pair = {
    positiveConnection: "P",
    negativeConnection: "N",
    targetLength: "10.3mm",
    lengthTolerance: "0.1mm",
  }
  expect(
    differentialPairProps.safeParse({ ...pair, maxLength: "10.2mm" }).success,
  ).toBe(true)
  expect(
    differentialPairProps.safeParse({ ...pair, maxLength: "10.199999mm" })
      .success,
  ).toBe(false)
})

test("relative route offsets compare at the same precision as absolute bounds", () => {
  const relative = (offset: number) => ({
    reference: "longest_manhattan",
    of: [".A"],
    offset,
  })
  const bus = {
    connections: ["A"],
    targetLength: relative(-8.2),
    lengthTolerance: 0.1,
  }
  expect(
    busProps.safeParse({ ...bus, maxLength: relative(-8.3) }).success,
  ).toBe(true)
  expect(
    busProps.safeParse({ ...bus, maxLength: relative(-8.300001) }).success,
  ).toBe(false)
})

test("equivalent millimetre and mil bounds do not form an empty range", () => {
  const bus = { connections: ["A"], maxLength: "700mil" }
  expect(busProps.safeParse({ ...bus, minLength: "17.78mm" }).success).toBe(
    true,
  )
  expect(busProps.safeParse({ ...bus, minLength: "17.780001mm" }).success).toBe(
    false,
  )
})
