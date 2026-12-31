import { expect, test } from "bun:test"
import { pcbDriverReceiverChannelProps } from "../lib/simulation/pcb-driver-receiver-channel"

const baseChannel = {
  name: "DQ0",
  driverRef: ".U1 > .A1",
  receiverRef: ".U2 > .A1",
}

test("accepts valid PRBS seeds in 1..2^n-1 and omitted seeds", () => {
  expect(pcbDriverReceiverChannelProps.safeParse(baseChannel).success).toBe(
    true,
  )
  expect(
    pcbDriverReceiverChannelProps.safeParse({
      ...baseChannel,
      seed: 1,
    }).success,
  ).toBe(true)
  expect(
    pcbDriverReceiverChannelProps.safeParse({
      ...baseChannel,
      pattern: "prbs7",
      seed: 127,
    }).success,
  ).toBe(true)
  expect(
    pcbDriverReceiverChannelProps.safeParse({
      ...baseChannel,
      pattern: "prbs15",
      seed: 1,
    }).success,
  ).toBe(true)
  expect(
    pcbDriverReceiverChannelProps.safeParse({
      ...baseChannel,
      pattern: "prbs15",
      seed: 32767,
    }).success,
  ).toBe(true)
  expect(
    pcbDriverReceiverChannelProps.safeParse({
      ...baseChannel,
      pattern: "prbs31",
      seed: 2147483647,
    }).success,
  ).toBe(true)
})

test("rejects zero and negative seeds for default and explicit prbsN patterns", () => {
  for (const [pattern, max] of [
    [undefined, 127],
    ["prbs7", 127],
    ["prbs15", 32767],
    ["prbs31", 2147483647],
  ] as const) {
    for (const seed of [0, -1, -128]) {
      const parsed = pcbDriverReceiverChannelProps.safeParse({
        ...baseChannel,
        ...(pattern ? { pattern } : {}),
        seed,
      })
      expect(parsed.success).toBe(false)
      if (!parsed.success) {
        expect(parsed.error.issues[0]?.path).toEqual(["seed"])
        expect(parsed.error.issues[0]?.message).toBe(
          `Signal "DQ0": ${pattern ?? "prbs7"} seed must be an integer in 1..${max}.`,
        )
      }
    }
  }
})

test("rejects seeds above 2^n-1 and non-integer seeds", () => {
  expect(
    pcbDriverReceiverChannelProps.safeParse({
      ...baseChannel,
      pattern: "prbs7",
      seed: 128,
    }).success,
  ).toBe(false)
  expect(
    pcbDriverReceiverChannelProps.safeParse({
      ...baseChannel,
      pattern: "prbs15",
      seed: 32768,
    }).success,
  ).toBe(false)
  expect(
    pcbDriverReceiverChannelProps.safeParse({
      ...baseChannel,
      pattern: "prbs31",
      seed: 2147483648,
    }).success,
  ).toBe(false)
  expect(
    pcbDriverReceiverChannelProps.safeParse({
      ...baseChannel,
      pattern: "prbs7",
      seed: 1.5,
    }).success,
  ).toBe(false)
  expect(
    pcbDriverReceiverChannelProps.safeParse({
      ...baseChannel,
      pattern: "prbs7",
      seed: Number.NaN,
    }).success,
  ).toBe(false)
})

test("leaves seed unrestricted for non-PRBS patterns", () => {
  expect(
    pcbDriverReceiverChannelProps.safeParse({
      ...baseChannel,
      pattern: "clock",
      seed: 0,
    }).success,
  ).toBe(true)
  expect(
    pcbDriverReceiverChannelProps.safeParse({
      ...baseChannel,
      pattern: "0101",
      seed: 0,
    }).success,
  ).toBe(true)
})
