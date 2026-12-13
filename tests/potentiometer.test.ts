import { expect, test } from "bun:test"
import {
  potentiometerProps,
  type PotentiometerProps,
} from "../lib/components/potentiometer"
import { expectTypeOf } from "expect-type"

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
  }
  expectTypeOf(rawProps).toMatchTypeOf<PotentiometerProps>()
})

test("reads the simulated wiper resistance in ohms", () => {
  const props: PotentiometerProps = {
    name: "P1",
    maxResistance: "100k",
    simWiperResistance: "25k",
  }
  expect(potentiometerProps.parse(props)).toMatchObject({
    maxResistance: 100_000,
    simWiperResistance: 25_000,
  })
})

test("accepts either end of the track and leaves an omitted setting unset", () => {
  const props = { name: "P1", maxResistance: "100k" }
  for (const simWiperResistance of [0, 100_000]) {
    expect(
      potentiometerProps.parse({ ...props, simWiperResistance })
        .simWiperResistance,
    ).toBe(simWiperResistance)
  }
  expect(potentiometerProps.parse(props).simWiperResistance).toBeUndefined()
})

test("rejects a wiper resistance outside the track", () => {
  for (const simWiperResistance of [-1, "101k", Infinity, NaN]) {
    expect(
      potentiometerProps.safeParse({
        name: "P1",
        maxResistance: "100k",
        simWiperResistance,
      }).success,
    ).toBe(false)
  }
})
