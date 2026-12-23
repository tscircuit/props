import type { AutocompleteString } from "lib/common/autocomplete"
import { z } from "zod"

export const identifier = z.string().trim().min(1)

function named<T extends string>() {
  return identifier as z.ZodType<AutocompleteString<T>>
}

/** Built-in suggestions also accept host-registered engine names. */
export const slicerEngineName = named<"orcaslicer" | "bambustudio">()
export type SlicerEngineName = z.input<typeof slicerEngineName>

const percentage = z
  .custom<`${number}%`>(
    (v) => typeof v === "string" && /^(?:\d+(?:\.\d+)?|\.\d+)%$/.test(v),
    'Expected a percentage such as "7.1%"',
  )
  .transform((v) => Number(v.slice(0, -1)))
  .pipe(z.number().min(0).max(100))

const speed = z
  .union([
    z.number(),
    z
      .custom<`${number}mm/s`>(
        (v) =>
          typeof v === "string" && /^(?:\d+(?:\.\d+)?|\.\d+)mm\/s$/.test(v),
        'Expected a speed such as "87.5mm/s"',
      )
      .transform((v) => Number(v.slice(0, -4))),
  ])
  .pipe(z.number().finite().positive())

/** Overrides inherit from the plate profile, then the part. Explicit zero
 * values are meaningful. Percentages parse to points (7.1% becomes 7.1).
 */
export const fdmSettings = z
  .object({
    wallLoops: z.number().int().nonnegative().safe().optional(),
    infillDensity: percentage.optional(),
    infillPattern: named<"grid" | "cubic" | "gyroid">().optional(),
    seamGap: percentage.optional(),
    outerWallSpeed: speed.optional(),
  })
  .strict()

export type FdmSettings = z.output<typeof fdmSettings>
