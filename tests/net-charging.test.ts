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
    }),
  ).toEqual({
    name: "VMOTOR",
    nominalVoltage: 9,
    maxChargingCurrent: 0.5,
  })
})
test("net voltage and charging current reject invalid values and units", () => {
  for (const bad of [
    { nominalVoltage: 0 },
    { nominalVoltage: "foo" },
    { nominalVoltage: "9A" },
    { nominalVoltage: "1e309" },
    { nominalVoltage: "9e308" },
    { nominalVoltage: "1e400" },
    { nominalVoltage: "1e1000" },
    { nominalVoltage: "1e+309" },
    { nominalVoltage: " 1e309 " },
    { nominalVoltage: "1e309V" },
    { maxChargingCurrent: "3V" },
    { maxChargingCurrent: -1 },
    { maxChargingCurrent: Infinity },
    { maxChargingCurrent: "1e309" },
    { maxChargingCurrent: "9e308" },
    { maxChargingCurrent: "1e400" },
    { maxChargingCurrent: "1e1000" },
    { maxChargingCurrent: "1e+309" },
    { maxChargingCurrent: " 1e309 " },
    { maxChargingCurrent: "1e309A" },
  ]) {
    expect(() => netProps.parse({ name: "VIN", ...bad })).toThrow()
  }
})
