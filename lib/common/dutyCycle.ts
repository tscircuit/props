import { z } from "zod"

/** Parses a fraction (0.5, "0.5") or percentage ("50%") into a fraction from 0 to 1. */
export const dutyCycle = z
  .union([
    z.number(),
    z
      .string()
      .trim()
      .regex(
        /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?\s*%?$/,
        'Expected a duty cycle fraction or percentage, e.g. 0.5 or "50%"',
      )
      .transform((value) =>
        value.endsWith("%") ? Number(value.slice(0, -1)) / 100 : Number(value),
      ),
  ])
  .pipe(
    z
      .number()
      .min(0, "Duty cycle must be non-negative")
      .max(1, "Duty cycle cannot be greater than 100%"),
  )
