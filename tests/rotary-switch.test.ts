import { expect, test } from "bun:test"
import { expectTypeOf } from "expect-type"
import {
  type RotarySwitchProps,
  rotarySwitchProps,
} from "../lib/components/rotary-switch"

test("parses rotary switch props with default single pole and explicit positions", () => {
  const rawProps: RotarySwitchProps = {
    name: "SW1",
    positions: 12,
  }

  const parsedProps = rotarySwitchProps.parse(rawProps)
  expect(parsedProps.poles).toBe(1)
  expect(parsedProps.positions).toBe(12)
  expectTypeOf(parsedProps.poles).toEqualTypeOf<number>()
})

test("parses multi-pole rotary switch props with connections, pinLabels, noConnect, and simPosition", () => {
  const noConnectPins = ["p3_pos1", "p4_pos1"] as const
  const rawProps: RotarySwitchProps = {
    name: "SW1",
    poles: 4,
    positions: 3,
    manufacturerPartNumber: "SR2611F-0403",
    pinLabels: {
      pin13: "AUDIO_IN",
      pin1: ["TAP_1", "LOW_GAIN"],
    },
    noConnect: noConnectPins,
    connections: {
      AUDIO_IN: ".R1 > .pin1",
      p1_pos2: ".R2 > .pin1",
    },
    simPosition: 2,
    simCloseAt: "1ms",
    simOpenAt: "5ms",
    simSwitchFrequency: "1kHz",
  }

  const parsedProps = rotarySwitchProps.parse(rawProps)
  expect(parsedProps.poles).toBe(4)
  expect(parsedProps.positions).toBe(3)
  expect(parsedProps.simPosition).toBe(2)
  expect(parsedProps.simCloseAt).toBe(1)
  expect(parsedProps.simOpenAt).toBe(5)
  expect(parsedProps.simSwitchFrequency).toBe(1000)
  expect(parsedProps.noConnect).toEqual(["p3_pos1", "p4_pos1"])
  expect(parsedProps.connections?.AUDIO_IN).toBe(".R1 > .pin1")
})

test("rejects invalid pole, position, or simPosition counts", () => {
  expect(
    rotarySwitchProps.safeParse({
      name: "SW1",
      poles: 0,
      positions: 3,
    }).success,
  ).toBe(false)

  expect(
    rotarySwitchProps.safeParse({
      name: "SW1",
      poles: 1.5,
      positions: 3,
    }).success,
  ).toBe(false)

  expect(
    rotarySwitchProps.safeParse({
      name: "SW1",
      poles: 2,
      positions: 1,
    }).success,
  ).toBe(false)

  expect(
    rotarySwitchProps.safeParse({
      name: "SW1",
      poles: 4,
      positions: 3,
      simPosition: 0,
    }).success,
  ).toBe(false)

  expect(() =>
    rotarySwitchProps.parse({
      name: "SW1",
      poles: 4,
      positions: 3,
      simPosition: 4,
    }),
  ).toThrow("simPosition must not exceed positions")
})
