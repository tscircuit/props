import { describe, expect, test } from "bun:test"
import { fuseProps } from "lib/components/fuse"
import { inductorProps } from "lib/components/inductor"

describe("fuseProps rating validation", () => {
  test("accepts valid numeric and SI current/voltage ratings", () => {
    const parsedA = fuseProps.parse({
      name: "F1",
      currentRating: "500mA",
      voltageRating: "32V",
    })
    expect(parsedA.currentRating).toBe(0.5)
    expect(parsedA.voltageRating).toBe(32)

    const parsedB = fuseProps.parse({
      name: "F2",
      currentRating: 2,
      voltageRating: 250,
    })
    expect(parsedB.currentRating).toBe(2)
    expect(parsedB.voltageRating).toBe(250)

    expect(
      fuseProps.parse({ name: "F3", currentRating: "500m" }).currentRating,
    ).toBe(0.5)
    expect(
      fuseProps.parse({ name: "F4", currentRating: "500ma" }).currentRating,
    ).toBe(0.5)
    expect(
      fuseProps.parse({ name: "F5", currentRating: "100uA" }).currentRating,
    ).toBe(1e-4)
    expect(
      fuseProps.parse({ name: "F6", currentRating: "100\u00B5A" })
        .currentRating,
    ).toBe(1e-4)
    expect(
      fuseProps.parse({ name: "F7", currentRating: "100\u03BCA" })
        .currentRating,
    ).toBe(1e-4)
    expect(
      fuseProps.parse({ name: "F8", currentRating: "2.5e-1A" }).currentRating,
    ).toBe(0.25)
    expect(
      fuseProps.parse({
        name: "F9",
        currentRating: "1A",
        voltageRating: "1.5kV",
      }).voltageRating,
    ).toBe(1500)
    expect(
      fuseProps.parse({
        name: "F11",
        currentRating: "2a",
        voltageRating: "32v",
      }),
    ).toMatchObject({
      currentRating: 2,
      voltageRating: 32,
    })
    expect(
      fuseProps.parse({
        name: "F12",
        currentRating: "1A",
        voltageRating: "32kv",
      }).voltageRating,
    ).toBe(32000)

    const withoutVoltage = fuseProps.parse({
      name: "F10",
      currentRating: "3A",
    })
    expect(withoutVoltage.voltageRating).toBeUndefined()
  })

  test("rejects stacked prefixes, mismatched units, trailing tokens, and non-positive values", () => {
    const invalidCurrentRatings = [
      "5kk",
      "2V",
      "2kkA",
      "1kMA",
      "5A-",
      "10ohm",
      "",
      "   ",
      "Infinity",
      "NaN",
      0,
      -1,
      "-500mA",
      Number.NaN,
      Number.POSITIVE_INFINITY,
    ]
    for (const currentRating of invalidCurrentRatings) {
      const result = fuseProps.safeParse({
        name: "F_BAD",
        currentRating,
      })
      expect(result.success).toBe(false)
    }

    const invalidVoltageRatings = [
      "32kkV",
      "5A",
      "12V-",
      "1kMV",
      "",
      "Infinity",
      0,
      -5,
      "-3.3V",
      Number.NaN,
      Number.POSITIVE_INFINITY,
    ]
    for (const voltageRating of invalidVoltageRatings) {
      const result = fuseProps.safeParse({
        name: "F_BAD_V",
        currentRating: "1A",
        voltageRating,
      })
      expect(result.success).toBe(false)
    }
  })

  test("handles whitespace-separated, leading-decimal, and signed SI strings while rejecting zero/overflow strings", () => {
    expect(
      fuseProps.parse({
        name: "F_WS",
        currentRating: "  500 mA  ",
        voltageRating: "1.5 kV",
      }),
    ).toMatchObject({
      currentRating: 0.5,
      voltageRating: 1500,
    })
    expect(
      fuseProps.parse({ name: "F_DOT", currentRating: ".5A" }).currentRating,
    ).toBe(0.5)
    expect(
      fuseProps.parse({ name: "F_PLUS", currentRating: "+2.5A" }).currentRating,
    ).toBe(2.5)

    for (const badRating of ["0A", "-0A", "0.0mA", "1e999A"]) {
      expect(
        fuseProps.safeParse({ name: "F_ZERO_OR_INF", currentRating: badRating })
          .success,
      ).toBe(false)
    }
  })
})

describe("inductorProps maxCurrentRating validation", () => {
  test("accepts valid numeric and SI maxCurrentRating or omitted rating", () => {
    expect(
      inductorProps.parse({
        name: "L1",
        inductance: "10uH",
        maxCurrentRating: "2A",
      }).maxCurrentRating,
    ).toBe(2)

    expect(
      inductorProps.parse({
        name: "L2",
        inductance: "10uH",
        maxCurrentRating: "750mA",
      }).maxCurrentRating,
    ).toBe(0.75)

    expect(
      inductorProps.parse({
        name: "L3",
        inductance: "10uH",
        maxCurrentRating: 1.5,
      }).maxCurrentRating,
    ).toBe(1.5)

    expect(
      inductorProps.parse({
        name: "L5",
        inductance: "10uH",
        maxCurrentRating: "2a",
      }).maxCurrentRating,
    ).toBe(2)

    expect(
      inductorProps.parse({
        name: "L4",
        inductance: "10uH",
      }).maxCurrentRating,
    ).toBeUndefined()
  })

  test("rejects malformed or wrong-unit maxCurrentRating values", () => {
    const invalidMaxCurrentRatings = [
      "2kkA",
      "1.5V",
      "2A-",
      "5kk",
      "",
      "Infinity",
      0,
      -2,
      "-1A",
      Number.NaN,
      Number.POSITIVE_INFINITY,
    ]
    for (const maxCurrentRating of invalidMaxCurrentRatings) {
      const result = inductorProps.safeParse({
        name: "L_BAD",
        inductance: "10uH",
        maxCurrentRating,
      })
      expect(result.success).toBe(false)
    }
  })
})
