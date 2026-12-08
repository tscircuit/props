import { z } from "zod"

const SI_PREFIX_MULTIPLIERS: Record<string, number> = {
  Y: 1e24,
  Z: 1e21,
  E: 1e18,
  P: 1e15,
  T: 1e12,
  G: 1e9,
  M: 1e6,
  K: 1e3,
  k: 1e3,
  m: 1e-3,
  u: 1e-6,
  "\u00B5": 1e-6,
  "\u03BC": 1e-6,
  n: 1e-9,
  p: 1e-12,
  f: 1e-15,
  a: 1e-18,
  z: 1e-21,
  y: 1e-24,
}

const POSITIVE_SI_VALUE_REGEX =
  /^([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:[eE][+-]?\d+)?)\s*([A-Za-z\u00B5\u03BC]*)$/

function resolveSiSuffixMultiplier(
  suffix: string,
  expectedUnit: "A" | "V",
): number | null {
  if (suffix === "") return 1
  if (Object.hasOwn(SI_PREFIX_MULTIPLIERS, suffix)) {
    return SI_PREFIX_MULTIPLIERS[suffix]!
  }
  if (expectedUnit === "A" && suffix === "ma") {
    return 1e-3
  }
  if (suffix.endsWith(expectedUnit)) {
    const prefix = suffix.slice(0, -expectedUnit.length)
    if (prefix === "") return 1
    if (Object.hasOwn(SI_PREFIX_MULTIPLIERS, prefix)) {
      return SI_PREFIX_MULTIPLIERS[prefix]!
    }
  }
  return null
}

/**
 * Creates a Zod schema that parses a strictly positive finite SI quantity
 * (numeric or string) with optional single-letter SI prefix and expected base unit.
 */
export function createPositiveSiRatingSchema(
  expectedUnit: "A" | "V",
  quantityName: string,
) {
  return z.union([z.number(), z.string()]).transform((raw, ctx): number => {
    if (typeof raw === "number") {
      if (Number.isFinite(raw) && raw > 0) {
        return raw
      }
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Expected a positive finite ${quantityName}`,
      })
      return z.NEVER
    }

    const trimmed = raw.trim()
    const match = POSITIVE_SI_VALUE_REGEX.exec(trimmed)
    if (!match) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Invalid ${quantityName} "${raw}"`,
      })
      return z.NEVER
    }

    const multiplier = resolveSiSuffixMultiplier(match[2]!, expectedUnit)
    if (multiplier === null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Invalid ${quantityName} "${raw}"`,
      })
      return z.NEVER
    }

    const numericMagnitude = Number(match[1])
    const scaled = Number.parseFloat(
      (numericMagnitude * multiplier).toPrecision(12),
    )
    if (!Number.isFinite(scaled) || scaled <= 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Expected a positive finite ${quantityName}`,
      })
      return z.NEVER
    }

    return scaled
  })
}

export const positiveCurrentRating = createPositiveSiRatingSchema(
  "A",
  "current rating in amperes",
)

export const positiveVoltageRating = createPositiveSiRatingSchema(
  "V",
  "voltage rating in volts",
)
