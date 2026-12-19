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

test("should strictly validate battery capacity without throwing in safeParse", () => {
  expect(batteryProps.parse({ name: "bat3", capacity: 2500 }).capacity).toBe(
    2500,
  )
  expect(
    batteryProps.parse({ name: "bat4", capacity: "2000mAh" }).capacity,
  ).toBe(2000)
  expect(
    batteryProps.parse({ name: "bat5", capacity: " 1500.5 mAh " }).capacity,
  ).toBeCloseTo(1500.5)

  for (const invalid of [
    "abcmAh",
    "NaNmAh",
    "2000abcmAh",
    "2000mAhmAh",
    "-500mAh",
    -500,
    Number.POSITIVE_INFINITY,
    "InfinitymAh",
    "mAh",
    "2000",
  ]) {
    const result = batteryProps.safeParse({
      name: "bat_bad",
      capacity: invalid,
    })
    expect(result.success).toBe(false)
  }
})
