import { expect, test } from "bun:test"
import { batteryProps, type BatteryProps } from "lib/components/battery"

test("should parse voltage and standard for battery", () => {
  const raw: BatteryProps = {
    name: "bat1",
    voltage: "9V",
    standard: "9V",
  }
  const parsed = batteryProps.parse(raw)
  expect(parsed.voltage).toBe(9)
  expect(parsed.standard).toBe("9V")
})

test("should fail with invalid standard", () => {
  const raw = { name: "bat2", standard: "invalid" } as any
  expect(() => batteryProps.parse(raw)).toThrow()
})

test("should parse valid battery capacities in mAh", () => {
  for (const capacity of [
    2500,
    "2500mAh",
    "2500 mAh",
    " 2500mAh ",
    "2.5e3mAh",
  ]) {
    const parsed = batteryProps.parse({ name: "bat3", capacity })
    expect(parsed.capacity).toBe(2500)
  }
})

test("should reject malformed and non-positive battery capacities without throwing in safeParse", () => {
  for (const capacity of [
    "abcmAh",
    "100abcmAh",
    "100mAhmAh",
    "100Ah",
    "-100mAh",
    "0mAh",
    0,
    -500,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    "",
  ]) {
    const result = batteryProps.safeParse({ name: "bat4", capacity })
    expect(result.success).toBe(false)
  }
})
