import { expect, test } from "bun:test"
import { analogDcSweepSimulationProps } from "lib/components/analogdcsweepsimulation"

test("analogDcSweepSimulationProps rejects non-finite numbers and non-V/A unit suffixes", () => {
  expect(
    analogDcSweepSimulationProps.parse({
      sweepSource: ".I1",
      sweepStart: "0mA",
      sweepStop: "10mA",
      sweepStep: "2mA",
    }),
  ).toMatchObject({
    sweepSource: ".I1",
    sweepStart: 0,
    sweepStop: 0.01,
    sweepStep: 0.002,
  })
  expect(() =>
    analogDcSweepSimulationProps.parse({
      sweepSource: ".V1",
      sweepStart: 0,
      sweepStop: Number.POSITIVE_INFINITY,
      sweepStep: 1,
    }),
  ).toThrow("Expected a finite voltage or current quantity")
  expect(() =>
    analogDcSweepSimulationProps.parse({
      sweepSource: ".V1",
      sweepStart: "0Hz",
      sweepStop: "5Hz",
      sweepStep: "1Hz",
    }),
  ).toThrow("Expected a finite voltage or current quantity")
})
