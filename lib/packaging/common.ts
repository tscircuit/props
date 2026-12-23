import { distance } from "lib/common/distance"
import { url } from "lib/common/url"
import { z } from "zod"

export const identity = z.string().trim().min(1)
export const modelUrl = url.pipe(identity)
export const quantity = z.number().int().positive().safe()

// The general SI parser also accepts non-length units. A carton marked "9in"
// must never silently become 9 mm because the unit was mistyped.
const length = z
  .union([
    z.number(),
    z
      .string()
      .trim()
      .toLowerCase()
      .regex(
        /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?\s*(?:mm|cm|m|um|µm|μm|nm|in|mil|ft)?$/,
        "Expected a distance in mm or a length with units",
      )
      .transform((value) =>
        Number.isNaN(Number(value)) ? value : Number(value),
      ),
  ])
  .pipe(distance)
  .pipe(z.number().finite())

export const extent = length.pipe(z.number().positive())
export const clearance = length.pipe(z.number().nonnegative())
export const size = z.object({ x: extent, y: extent, z: extent }).strict()
export const position = z.object({ x: length, y: length, z: length }).strict()
