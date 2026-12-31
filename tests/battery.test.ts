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

test("should parse valid numeric and mAh battery capacities", () => {
  expect(batteryProps.parse({ name: "bat3", capacity: 2500 }).capacity).toBe(
    2500,
  )
  expect(
    batteryProps.parse({ name: "bat4", capacity: "500mAh" }).capacity,
  ).toBe(500)
  expect(
    batteryProps.parse({ name: "bat5", capacity: " 2500.5 mAh " }).capacity,
  ).toBe(2500.5)
  expect(batteryProps.parse({ name: "bat6", capacity: ".5mAh" }).capacity).toBe(
    0.5,
  )
  expect(
    batteryProps.parse({ name: "bat7", capacity: "1e3mAh" }).capacity,
  ).toBe(1000)
})

test("should reject malformed, non-finite, or non-positive battery capacities via safeParse without throwing", () => {
  for (const badCapacity of [
    "abcmAh",
    "mAh",
    "500abcmAh",
    "500mAhmAh",
    "500",
    "500Ah",
    "InfinitymAh",
    "1e309mAh",
    "-500mAh",
    "0mAh",
    0,
    -100,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.NEGATIVE_INFINITY,
  ]) {
    const result = batteryProps.safeParse({
      name: "bat_bad",
      capacity: badCapacity,
    })
    expect(result.success).toBe(false)
  }
})
