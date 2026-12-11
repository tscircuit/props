import { expect, test } from "bun:test"
import { currentSourceProps } from "lib/components/currentsource"
import { voltageSourceProps } from "lib/components/voltagesource"

for (const source of [voltageSourceProps, currentSourceProps]) {
  test(`${source === voltageSourceProps ? "voltage" : "current"} source parses the complete duty cycle`, () => {
    for (const [input, fraction] of [
      [" 50 % ", 0.5],
      ["+.5", 0.5],
      ["1e-1", 0.1],
      ["1e2%", 1],
      ["0%", 0],
      [0, 0],
    ] as const) {
      expect(source.parse({ name: "source", dutyCycle: input }).dutyCycle).toBe(
        fraction,
      )
    }

    for (const input of ["50%%", "0.5abc", "0.75 volts", "0.1.2", "", "0x1"]) {
      expect(
        source.safeParse({ name: "source", dutyCycle: input }).success,
      ).toBe(false)
    }

    for (const input of [-0.01, "-0.01", "-1e-1%"]) {
      expect(() => source.parse({ name: "source", dutyCycle: input })).toThrow(
        "Duty cycle must be non-negative",
      )
    }
  })
}
