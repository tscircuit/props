import { describe, expect, test } from "bun:test"
import { currentSourceProps } from "lib/components/currentsource"
import { voltageSourceProps } from "lib/components/voltagesource"

describe.each([
  ["voltagesource", voltageSourceProps],
  ["currentsource", currentSourceProps],
] as const)("%s dutyCycle", (_, sourceProps) => {
  test.each([
    ["50%", 0.5],
    ["50 %", 0.5],
    ["50% ", 0.5],
    [" 50%", 0.5],
    ["0.5", 0.5],
    [".5", 0.5],
    ["1e-1", 0.1],
    ["0%", 0],
    ["100%", 1],
    [0, 0],
    [0.25, 0.25],
    [1, 1],
  ])("accepts %j", (value, expected) => {
    expect(sourceProps.parse({ name: "S1", dutyCycle: value }).dutyCycle).toBe(
      expected,
    )
  })

  test.each([
    "0.5abc",
    "50%%",
    "0.75 volts",
    "0.1.2",
    "50% extra",
    "abc",
    "",
    " ",
    "%",
    "0x1",
    "Infinity",
    "-0.1",
    "-5%",
    "1.5",
    "150%",
    -0.1,
    1.01,
    Number.NaN,
    Number.POSITIVE_INFINITY,
  ])("rejects %p", (value) => {
    expect(
      sourceProps.safeParse({ name: "S1", dutyCycle: value }).success,
    ).toBe(false)
  })
})
