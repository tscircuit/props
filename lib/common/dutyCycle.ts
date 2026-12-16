import { z } from "zod"

const DUTY_CYCLE_STRING_REGEX =
  /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?\s*%?$/

export const dutyCycle = z
  .union([
    z.number(),
    z
      .string()
      .trim()
      .regex(
        DUTY_CYCLE_STRING_REGEX,
        "Expected a duty cycle fraction or percentage",
      )
      .transform((value) => {
        const parsed = value.endsWith("%")
          ? Number(value.slice(0, -1).trim()) / 100
          : Number(value)
        return parsed === 0 ? 0 : parsed
      }),
  ])
  .pipe(
    z
      .number()
      .finite()
      .min(0, "Duty cycle must be non-negative")
      .max(1, "Duty cycle cannot be greater than 100%"),
  )
