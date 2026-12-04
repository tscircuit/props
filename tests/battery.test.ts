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

test("should parse valid capacity and reject malformed capacity without throwing in safeParse", () => {
  expect(
    batteryProps.parse({ name: "bat_ok1", capacity: "2500mAh" }).capacity,
  ).toBe(2500)
  expect(
    batteryProps.parse({ name: "bat_ok2", capacity: " 500.5 mAh " }).capacity,
  ).toBe(500.5)
  expect(batteryProps.parse({ name: "bat_ok3", capacity: 1200 }).capacity).toBe(
    1200,
  )

  const invalidCapacities: unknown[] = [
    "abcmAh",
    "NaNmAh",
    "100abcmAh",
    "100mAh_extra_mAh",
    "-500mAh",
    -500,
    Number.POSITIVE_INFINITY,
    "mAh",
  ]

  for (const capacity of invalidCapacities) {
    const result = batteryProps.safeParse({
      name: "bat_bad",
      capacity,
    })
    expect(result.success).toBe(false)
  }
})
