import { expect, test } from "bun:test"
import { analogDcSweepSimulationProps } from "lib/components/analogdcsweepsimulation"
import { breakoutProps } from "lib/components/breakout"
import { diodeProps } from "lib/components/diode"
import { schematicBoxProps } from "lib/components/schematic-box"
import { symbolProps } from "lib/components/symbol"

test("diodeProps preserves avalanche boolean flag and syncs variant for boolean flags", () => {
  const avalanche = diodeProps.parse({
    name: "D1",
    avalanche: true,
  })
  expect(avalanche.avalanche).toBe(true)
  expect(avalanche.standard).toBe(false)
  expect(avalanche.variant).toBe("avalanche")

  const schottky = diodeProps.parse({
    name: "D2",
    schottky: true,
  })
  expect(schottky.schottky).toBe(true)
  expect(schottky.standard).toBe(false)
  expect(schottky.variant).toBe("schottky")
})

test("schematicBoxProps rejects mixing partial width or height with overlay", () => {
  expect(
    schematicBoxProps.safeParse({
      width: 10,
      overlay: ["U1"],
    }).success,
  ).toBe(false)

  expect(
    schematicBoxProps.safeParse({
      height: 10,
      overlay: ["U1"],
    }).success,
  ).toBe(false)
})

test("analogDcSweepSimulationProps rejects non-finite sweep quantities", () => {
  expect(
    analogDcSweepSimulationProps.safeParse({
      sweepSource: ".V1",
      sweepStart: 0,
      sweepStop: Number.POSITIVE_INFINITY,
      sweepStep: Number.POSITIVE_INFINITY,
    }).success,
  ).toBe(false)

  expect(
    analogDcSweepSimulationProps.safeParse({
      sweepSource: ".V1",
      sweepStart: Number.NEGATIVE_INFINITY,
      sweepStop: 5,
      sweepStep: 1,
    }).success,
  ).toBe(false)
})

test("breakoutProps rejects non-finite fanoutMargin", () => {
  expect(
    breakoutProps.safeParse({
      fanoutMargin: Number.POSITIVE_INFINITY,
    }).success,
  ).toBe(false)
})

test("symbolProps rejects non-finite viewbox bounds", () => {
  expect(
    symbolProps.safeParse({
      viewbox: {
        minX: 0,
        maxX: Number.POSITIVE_INFINITY,
        minY: 0,
        maxY: 10,
      },
    }).success,
  ).toBe(false)

  expect(
    symbolProps.safeParse({
      viewbox: {
        minX: Number.NEGATIVE_INFINITY,
        maxX: 10,
        minY: 0,
        maxY: 10,
      },
    }).success,
  ).toBe(false)
})
