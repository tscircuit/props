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

test("should parse valid battery capacity values", () => {
  expect(batteryProps.parse({ name: "bat3", capacity: 2000 }).capacity).toBe(
    2000,
  )
  expect(
    batteryProps.parse({ name: "bat4", capacity: "2000mAh" }).capacity,
  ).toBe(2000)
  expect(
    batteryProps.parse({ name: "bat5", capacity: " 500.5 mAh " }).capacity,
  ).toBe(500.5)
})

test("should reject malformed, non-finite, and non-positive battery capacity values via safeParse", () => {
  for (const capacity of [
    "mAh",
    "abcmAh",
    "2000foo mAh",
    "500mAhmAh",
    "InfinitymAh",
    "-100mAh",
    -50,
    0,
    Number.POSITIVE_INFINITY,
  ]) {
    const result = batteryProps.safeParse({ name: "bat_bad", capacity })
    expect(result.success).toBe(false)
  }

  const badStringResult = batteryProps.safeParse({
    name: "bat_bad_unit",
    capacity: "2Ah",
  })
  expect(badStringResult.success).toBe(false)
  if (!badStringResult.success) {
    const firstIssue = badStringResult.error.issues[0]
    expect(firstIssue?.code).toBe("invalid_union")
    if (firstIssue?.code === "invalid_union") {
      expect(firstIssue.unionErrors[0]?.issues[0]?.message).toBe(
        'Expected a battery capacity in mAh, e.g. "2000mAh"',
      )
    }
  }
})
