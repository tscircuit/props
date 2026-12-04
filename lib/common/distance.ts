import { distance as baseDistance, length } from "circuit-json"
import { z } from "zod"

export type Distance = number | string

const calcString = z.string().regex(/^calc\(.*\)$/)

const VALID_LENGTH_UNITS = new Set([
  "pm",
  "nm",
  "um",
  "µm",
  "μm",
  "mm",
  "cm",
  "dm",
  "m",
  "km",
  "in",
  "IN",
  "ft",
  "FT",
  "yd",
  "mi",
  "mil",
])

const FINITE_NUMBER_STRING = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i
const LENGTH_WITH_UNIT_STRING =
  /^([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)\s*([a-zA-Zµμ]+)$/

function parseSchematicCoordinate(
  value: string | number,
  ctx: z.RefinementCtx,
): number {
  if (typeof value === "number") {
    if (!Number.isFinite(value)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Schematic coordinate must be a finite number",
      })
      return z.NEVER
    }
    return value
  }

  const trimmed = value.trim()
  if (/^calc\(.*\)$/i.test(trimmed)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: `calc(...) expressions are not supported for schematic coordinates (received "${value}")`,
    })
    return z.NEVER
  }

  if (trimmed.length === 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Schematic coordinate cannot be empty",
    })
    return z.NEVER
  }

  if (FINITE_NUMBER_STRING.test(trimmed)) {
    const parsedNumber = Number(trimmed)
    if (!Number.isFinite(parsedNumber)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Schematic coordinate must be finite (received "${value}")`,
      })
      return z.NEVER
    }
    return parsedNumber
  }

  const unitMatch = LENGTH_WITH_UNIT_STRING.exec(trimmed)
  if (!unitMatch || !VALID_LENGTH_UNITS.has(unitMatch[2]!)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: `Invalid schematic coordinate "${value}"`,
    })
    return z.NEVER
  }

  try {
    const parsed = baseDistance.safeParse(trimmed)
    if (!parsed.success || !Number.isFinite(parsed.data)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Invalid schematic coordinate "${value}"`,
      })
      return z.NEVER
    }
    return parsed.data
  } catch {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: `Invalid schematic coordinate "${value}"`,
    })
    return z.NEVER
  }
}

export const distance = baseDistance
export const pcbCoordinate = calcString.or(baseDistance)
export const schCoordinate = z
  .string()
  .or(z.number())
  .transform(parseSchematicCoordinate)

export { length }
