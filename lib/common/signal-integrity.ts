import { ms } from "circuit-json"
import { z } from "zod"

const decimalPattern = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/

/** A plain decimal number, so `Number`'s hex, binary, octal, blank and `Infinity` quirks are rejected. */
const decimal = (text: string) => {
  const trimmed = text.trim()
  return decimalPattern.test(trimmed) ? Number(trimmed) : Number.NaN
}

/** Parses a number, or a string with one of `units` as its suffix, scaled by that unit. */
const quantity = (units: Record<string, number>, message: string) => {
  const suffixes = Object.keys(units).sort((a, b) => b.length - a.length)
  return z
    .union([
      z.number(),
      z.string().transform((text, ctx) => {
        const value = text.trim()
        const unit = suffixes.find((suffix) => value.endsWith(suffix))!
        const scaled =
          decimal(value.slice(0, value.length - unit.length)) * units[unit]!
        if (Number.isNaN(scaled)) {
          ctx.addIssue({ code: z.ZodIssueCode.custom, message })
          return z.NEVER
        }
        return scaled
      }),
    ])
    .pipe(z.number().finite())
}

/** Parsed rates are bit/s; bytes/s and frequency units are not bit rates. */
export const signalBitRate = quantity(
  {
    "": 1,
    bps: 1,
    "bit/s": 1,
    kbps: 1e3,
    "kbit/s": 1e3,
    Mbps: 1e6,
    "Mbit/s": 1e6,
    Gbps: 1e9,
    "Gbit/s": 1e9,
    Tbps: 1e12,
    "Tbit/s": 1e12,
  },
  "Expected a bit rate in bit/s, e.g. 20Mbps or 250kbps",
).pipe(z.number().positive())

/** UI stays relative until the block or signal bit rate is known. */
const unitIntervals = z
  .string()
  .trim()
  .refine((value) => value.toUpperCase().endsWith("UI"))
  .transform((value) => decimal(value.slice(0, -2).trim()))
  .pipe(z.number().finite().nonnegative())
  .transform((value) => `${value}UI` as const)

export const signalTimeOrUi = z.union([
  unitIntervals,
  ms.pipe(z.number().nonnegative()),
])

const durationMessage = "duration must be finite and greater than zero."
const positiveTimeOrUi = z.union([
  unitIntervals.refine((value) => value !== "0UI"),
  ms.pipe(z.number().positive()),
])

/** Strictly positive time or UI, with the RFC diagnostic for every rejected value. UI is resolved by core at the block bit rate. */
export const signalDurationOrUi = z
  .union([z.string(), z.number(), z.nan()])
  .transform((value, ctx) => {
    const parsed = positiveTimeOrUi.safeParse(value)
    if (parsed.success) return parsed.data
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: durationMessage })
    return z.NEVER
  })
