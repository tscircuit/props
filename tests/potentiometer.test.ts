import { expect, test } from "bun:test"
import { expectTypeOf } from "expect-type"
import {
  type PotentiometerProps,
  potentiometerProps,
} from "../lib/components/potentiometer"

test("should parse potentiometer props with two_pin variant", () => {
  const rawProps: PotentiometerProps = {
    name: "potentiometer",
    maxResistance: "10k",
    pinVariant: "two_pin",
  }
  const parsedProps = potentiometerProps.parse(rawProps)
  expect(parsedProps.pinVariant).toBe("two_pin")
})

test("should parse potentiometer props with three_pin variant", () => {
  const rawProps: PotentiometerProps = {
    name: "potentiometer",
    maxResistance: "20k",
    pinVariant: "three_pin",
  }
  const parsedProps = potentiometerProps.parse(rawProps)
  expect(parsedProps.pinVariant).toBe("three_pin")
})

test("should enforce correct types for potentiometer props", () => {
  const rawProps: PotentiometerProps = {
    name: "potentiometer",
    maxResistance: "10k",
    pinVariant: "two_pin",
    simWiperPosition: 0.5,
    taper: "log",
  }
  expectTypeOf(rawProps).toMatchTypeOf<PotentiometerProps>()
})

test("should parse valid simWiperPosition and taper props", () => {
  for (const simWiperPosition of [0, 0.5, 1]) {
    for (const taper of ["linear", "log", "antilog"] as const) {
      const parsed = potentiometerProps.parse({
        name: "pot_audio",
        maxResistance: "100k",
        simWiperPosition,
        taper,
      })
      expect(parsed.simWiperPosition).toBe(simWiperPosition)
      expect(parsed.taper).toBe(taper)
    }
  }
})

test("should reject invalid simWiperPosition and taper values", () => {
  for (const invalidPos of [-0.1, 1.1, Number.NaN, Number.POSITIVE_INFINITY]) {
    expect(() =>
      potentiometerProps.parse({
        name: "pot_invalid",
        maxResistance: "10k",
        simWiperPosition: invalidPos,
      }),
    ).toThrow()
  }
  expect(() =>
    potentiometerProps.parse({
      name: "pot_invalid_taper",
      maxResistance: "10k",
      taper: "exponential" as unknown as "linear",
    }),
  ).toThrow()
})
