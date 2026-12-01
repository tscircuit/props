import { z } from "zod"

const QUANTITY_LITERAL_REGEX =
  /^([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?)\s*([a-zA-Z\u00b5\u03bc\u2126\u03a9_]+)?$/
const SI_PREFIX_PATTERN = "[yzafpnumkKMGTPEZY\\u00b5\\u03bc]"

/**
 * Wraps a `circuit-json` quantity parser so non-finite numbers (`Infinity`/`NaN`),
 * non-finite strings (`"Infinity"`), and mismatched or trailing unit suffixes are rejected.
 */
export function createFiniteQuantitySchema({
  parser,
  unitSuffixPattern,
  errorMessage,
}: {
  parser: z.ZodType<number, z.ZodTypeDef, number | string>
  unitSuffixPattern: string
  errorMessage: string
}): z.ZodType<number, z.ZodTypeDef, number | string> {
  // Keep SI prefixes case-sensitive so uppercase domain units (e.g. A, F, H, V, Hz) cannot impersonate SI prefixes.
  const validSuffixRegex = new RegExp(
    `^${SI_PREFIX_PATTERN}?(?:${unitSuffixPattern})?$`,
  )

  return z
    .union([z.number(), z.string()])
    .transform((rawQuantity, context): number => {
      let normalizedInput: number | string = rawQuantity
      if (typeof rawQuantity === "string") {
        const trimmed = rawQuantity.trim()
        const match = QUANTITY_LITERAL_REGEX.exec(trimmed)
        if (
          !match ||
          (match[2] !== undefined && !validSuffixRegex.test(match[2]))
        ) {
          context.addIssue({
            code: z.ZodIssueCode.custom,
            message: errorMessage,
          })
          return z.NEVER
        }
        normalizedInput = trimmed
      } else if (!Number.isFinite(rawQuantity)) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          message: errorMessage,
        })
        return z.NEVER
      }

      const parsed = parser.safeParse(normalizedInput)
      if (!parsed.success || !Number.isFinite(parsed.data)) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          message: errorMessage,
        })
        return z.NEVER
      }

      return parsed.data
    })
}
