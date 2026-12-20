import { z } from "zod"
import { quantity } from "./signal-integrity"

/**
 * A duty cycle, written as a fraction or as a percentage of the period.
 *
 * The whole string is parsed, so a malformed value is rejected instead of
 * being truncated the way `parseFloat` truncates it: "0.5abc" is an error,
 * not 0.5 (issue #1062). Surrounding whitespace is allowed, so "50% " parses
 * to the same value as "50%".
 */
export const dutyCyclePercentage = quantity(
  { "": 1, "%": 0.01 },
  "Expected a duty cycle as a fraction or a percentage, e.g. 0.5 or 50%",
).pipe(
  z
    .number()
    .min(0, "Duty cycle must be non-negative")
    .max(1, "Duty cycle cannot be greater than 100%"),
)
