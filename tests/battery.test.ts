import { expect, test } from "bun:test"
import { type BatteryProps, batteryProps } from "lib/components/battery"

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

test("battery capacity parses valid mAh/Ah strings and rejects malformed or non-positive inputs via safeParse", () => {
  expect(batteryProps.parse({ name: "bat1", capacity: 1200 }).capacity).toBe(
    1200,
  )
  expect(
    batteryProps.parse({ name: "bat1", capacity: "2200 mAh" }).capacity,
  ).toBe(2200)
  expect(batteryProps.parse({ name: "bat1", capacity: "1.5Ah" }).capacity).toBe(
    1500,
  )

  for (const invalid of [
    "500abcmAh",
    "abcmAh",
    "-100mAh",
    "0mAh",
    0,
    -50,
    Number.POSITIVE_INFINITY,
    Number.NaN,
  ]) {
    const result = batteryProps.safeParse({ name: "bat1", capacity: invalid })
    expect(result.success).toBe(false)
  }
})
