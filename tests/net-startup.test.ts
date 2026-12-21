import { expect, test } from "bun:test"
import { netProps } from "../lib/components/net"

const parse = (startup: unknown) =>
  netProps.parse({ name: "VIN", startup }).startup
test("omitted startup is unknown, explicit budgets normalize to SI", () => {
  expect(
    parse({ voltage: 9, availableCurrent: "1e-3" })?.availableCurrent,
  ).toBe(0.001)
  expect(netProps.parse({ name: "VIN" })).toEqual({ name: "VIN" })
  expect(
    parse({
      voltage: "9000mV",
      availableCurrent: "500mA",
      maxSlewRate: "0.5V/ms",
      minPrechargeResistance: "15Ω",
    }),
  ).toEqual({
    voltage: 9,
    availableCurrent: 0.5,
    maxSlewRate: 500,
    minPrechargeResistance: 15,
  })
  expect(parse({ voltage: 9, availableCurrent: 0, maxSlewRate: 500 })).toEqual({
    voltage: 9,
    availableCurrent: 0,
    maxSlewRate: 500,
  })
})
test("invalid budgets and units fail instead of disabling a check", () => {
  for (const bad of [
    { voltage: 0 },
    { voltage: "foo" },
    { availableCurrent: "3V" },
    { availableCurrent: -1 },
    { availableCurrent: Infinity },
    { maxSlewRate: "5ms" },
    { maxSlewRate: "-2V/s" },
    { minPrechargeResistance: 0 },
    { riseTime: 1 },
  ]) {
    expect(() =>
      parse({ voltage: "9V", availableCurrent: "3A", ...bad }),
    ).toThrow()
  }
})
