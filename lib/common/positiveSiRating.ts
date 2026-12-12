import { z } from "zod"

const SI_PREFIX_MULTIPLIERS: Record<string, number> = {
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
}

const POSITIVE_SI_VALUE_REGEX =
  /^([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:[eE][+-]?\d+)?)\s*([A-Za-z\u00B5\u03BC]*)$/

function resolveSiSuffixMultiplier(
  suffix: string,
  expectedUnit: "A" | "V",
): number | null {
  if (suffix === "") return 1
  const lowerUnit = expectedUnit.toLowerCase()
  const lowerSuffix = suffix.toLowerCase()

  // Match explicit unit (including lowercase "a"/"v" and "<prefix>a"/"<prefix>v")
  // before bare prefix lookup so values like "2a" never resolve as attoamps.
  if (lowerSuffix === lowerUnit) {
    return 1
  }
  if (lowerSuffix.endsWith(lowerUnit)) {
    const prefix = suffix.slice(0, -expectedUnit.length)
    if (Object.hasOwn(SI_PREFIX_MULTIPLIERS, prefix)) {
      return SI_PREFIX_MULTIPLIERS[prefix]!
    }
  }
  if (Object.hasOwn(SI_PREFIX_MULTIPLIERS, suffix)) {
    return SI_PREFIX_MULTIPLIERS[suffix]!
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
    const multiplier = match
      ? resolveSiSuffixMultiplier(match[2]!, expectedUnit)
      : null
    if (!match || multiplier === null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Invalid ${quantityName} "${raw}" (expected a positive number with optional SI prefix and "${expectedUnit}" unit, such as "500m${expectedUnit}" or "2${expectedUnit}")`,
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
