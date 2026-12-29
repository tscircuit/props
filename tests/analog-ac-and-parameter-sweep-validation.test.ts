import { expect, test } from "bun:test"
import { analogAcSweepSimulationProps } from "lib/components/analogacsweepsimulation"
import { analogSweepParameterProps } from "lib/components/analogsweepparameter"

test("analogAcSweepSimulationProps rejects non-finite frequencies and mismatched or malformed units", () => {
  expect(
    analogAcSweepSimulationProps.parse({
      sweepType: "decade",
      startFrequency: "10Hz",
      stopFrequency: "2.4GHz",
      samplesPerInterval: 10,
    }),
  ).toMatchObject({
    startFrequency: 10,
    stopFrequency: 2_400_000_000,
    samplesPerInterval: 10,
  })

  expect(
    analogAcSweepSimulationProps.parse({
      sweepType: "linear",
      startFrequency: 100,
      stopFrequency: "1k",
      sampleCount: 50,
    }),
  ).toMatchObject({
    startFrequency: 100,
    stopFrequency: 1000,
    sampleCount: 50,
  })

  for (const invalidSweep of [
    {
      sweepType: "decade",
      startFrequency: 10,
      stopFrequency: Number.POSITIVE_INFINITY,
      samplesPerInterval: 10,
    },
    {
      sweepType: "decade",
      startFrequency: Number.NEGATIVE_INFINITY,
      stopFrequency: 100,
      samplesPerInterval: 10,
    },
    {
      sweepType: "decade",
      startFrequency: "Infinity",
      stopFrequency: "1kHz",
      samplesPerInterval: 10,
    },
    {
      sweepType: "decade",
      startFrequency: "10V",
      stopFrequency: "1kHz",
      samplesPerInterval: 10,
    },
    {
      sweepType: "decade",
      startFrequency: "10Hz",
      stopFrequency: "1kms",
      samplesPerInterval: 10,
    },
    {
      sweepType: "decade",
      startFrequency: "10Hz",
      stopFrequency: "1kHz_bad",
      samplesPerInterval: 10,
    },
    {
      sweepType: "linear",
      startFrequency: "10foo",
      stopFrequency: "1kHz",
      sampleCount: 10,
    },
  ]) {
    expect(analogAcSweepSimulationProps.safeParse(invalidSweep).success).toBe(
      false,
    )
  }
})

test("analogSweepParameterProps rejects non-finite coordinates, mismatched units, and blank targets", () => {
  expect(
    analogSweepParameterProps.parse({
      parameterType: "resistance",
      resistorRef: ".R1",
      values: [100, "1k", "1kohm", "100Ω"],
    }),
  ).toMatchObject({ values: [100, 1000, 1000, 100] })

  expect(
    analogSweepParameterProps.parse({
      parameterType: "capacitance",
      capacitorRef: ".C1",
      values: ["10n", "10nF", "10uF", "10µF"],
    }),
  ).toMatchObject({ values: [10e-9, 10e-9, 10e-6, 10e-6] })

  expect(
    analogSweepParameterProps.parse({
      parameterType: "inductance",
      inductorRef: ".L1",
      start: "1m",
      stop: "10mH",
      step: "1mH",
    }),
  ).toMatchObject({ start: 1e-3, stop: 10e-3, step: 1e-3 })

  expect(
    analogSweepParameterProps.parse({
      parameterType: "voltage",
      net: "VCC",
      start: "500mV",
      stop: "5V",
      step: 0.5,
    }),
  ).toMatchObject({ start: 0.5, stop: 5, step: 0.5 })

  expect(
    analogSweepParameterProps.parse({
      parameterType: "current",
      currentSourceRef: ".I1",
      values: ["1m", "1mA", "1A"],
    }),
  ).toMatchObject({ values: [1e-3, 1e-3, 1] })

  for (const invalidParam of [
    {
      parameterType: "resistance",
      resistorRef: ".R1",
      values: [Number.POSITIVE_INFINITY],
    },
    {
      parameterType: "resistance",
      resistorRef: ".R1",
      start: 1,
      stop: Number.POSITIVE_INFINITY,
      step: 1,
    },
    {
      parameterType: "resistance",
      resistorRef: ".R1",
      values: ["Infinity"],
    },
    {
      parameterType: "resistance",
      resistorRef: ".R1",
      values: ["10V"],
    },
    {
      parameterType: "resistance",
      resistorRef: ".R1",
      values: ["5k_bad"],
    },
    {
      parameterType: "capacitance",
      capacitorRef: ".C1",
      values: ["10ohm"],
    },
    {
      parameterType: "inductance",
      inductorRef: ".L1",
      values: ["10V"],
    },
    {
      parameterType: "voltage",
      net: "VCC",
      values: ["10A"],
    },
    {
      parameterType: "current",
      currentSourceRef: ".I1",
      values: ["10V"],
    },
    {
      parameterType: "resistance",
      resistorRef: "   ",
      values: ["1k"],
    },
    {
      parameterType: "capacitance",
      capacitorRef: "   ",
      values: ["10nF"],
    },
    {
      parameterType: "inductance",
      inductorRef: "   ",
      values: ["1mH"],
    },
    {
      parameterType: "voltage",
      net: "   ",
      values: ["5V"],
    },
    {
      parameterType: "current",
      currentSourceRef: "   ",
      values: ["1mA"],
    },
  ]) {
    expect(analogSweepParameterProps.safeParse(invalidParam).success).toBe(
      false,
    )
  }
})
