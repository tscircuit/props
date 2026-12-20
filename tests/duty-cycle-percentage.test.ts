import { expect, test } from "bun:test"
import { currentSourceProps, voltageSourceProps } from "lib/index"

const sources = [
  ["voltageSource", voltageSourceProps],
  ["currentSource", currentSourceProps],
] as const

test.each(sources)("%s parses a whole duty cycle string", (_name, props) => {
  const parsed = [
    ["50%", 0.5],
    ["0.5", 0.5],
    ["1e-1", 0.1],
    ["50 %", 0.5],
    ["50% ", 0.5],
    [" 0.25 ", 0.25],
  ] as const

  for (const [dutyCycle, expected] of parsed) {
    expect(props.parse({ name: "s1", dutyCycle }).dutyCycle).toBeCloseTo(
      expected,
      10,
    )
  }

  expect(props.parse({ name: "s1", dutyCycle: 0.25 }).dutyCycle).toBe(0.25)
})

test.each(sources)(
  "%s rejects a malformed duty cycle instead of truncating it",
  (_name, props) => {
    // parseFloat reads each of these as a number and stops at the first
    // character it cannot parse, so they used to be accepted as the value
    // before that character (issue #1062).
    for (const dutyCycle of [
      "0.5abc",
      "50%%",
      "0.75 volts",
      "0.1.2",
      "abc",
      "%",
      "",
      "  ",
    ]) {
      expect(() => props.parse({ name: "s1", dutyCycle })).toThrow()
    }
  },
)

test.each(sources)("%s keeps the range check", (_name, props) => {
  expect(() => props.parse({ name: "s1", dutyCycle: "150%" })).toThrow(
    /greater than 100%/,
  )
  expect(() => props.parse({ name: "s1", dutyCycle: "-10%" })).toThrow(
    /non-negative/,
  )
  expect(() => props.parse({ name: "s1", dutyCycle: 2 })).toThrow()
  expect(props.parse({ name: "s1", dutyCycle: "100%" }).dutyCycle).toBe(1)
  expect(props.parse({ name: "s1", dutyCycle: "0%" }).dutyCycle).toBe(0)
})
