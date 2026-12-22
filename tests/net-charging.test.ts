import { expect, test } from "bun:test"
import { netProps } from "../lib/components/net"

test("net voltage and charging limits normalize independently to SI units", () => {
  expect(netProps.parse({ name: "VIN" })).toEqual({ name: "VIN" })
  expect(netProps.parse({ name: "VIN", nominalVoltage: "9V" })).toEqual({
    name: "VIN",
    nominalVoltage: 9,
  })
  expect(netProps.parse({ name: "VIN", maxChargingCurrent: 0 })).toEqual({
    name: "VIN",
    maxChargingCurrent: 0,
  })
  expect(
    netProps.parse({ name: "VIN", maxChargingCurrent: "1e-3" })
      .maxChargingCurrent,
  ).toBe(0.001)
  expect(
    netProps.parse({
      name: "VMOTOR",
      nominalVoltage: "9000mV",
      maxChargingCurrent: "500mA",
      maxSlewRate: "0.5V/ms",
      minPrechargeResistance: "15Ω",
    }),
  ).toEqual({
    name: "VMOTOR",
    nominalVoltage: 9,
    maxChargingCurrent: 0.5,
    maxSlewRate: 500,
    minPrechargeResistance: 15,
  })
})
test("voltage, current and ramp limits reject invalid values and units", () => {
  for (const bad of [
    { nominalVoltage: 0 },
    { nominalVoltage: "foo" },
    { nominalVoltage: "9A" },
    { maxChargingCurrent: "3V" },
    { maxChargingCurrent: -1 },
    { maxChargingCurrent: Infinity },
    { maxSlewRate: "5ms" },
    { maxSlewRate: "-2V/s" },
    { minPrechargeResistance: 0 },
  ]) {
    expect(() => netProps.parse({ name: "VIN", ...bad })).toThrow()
  }
})
