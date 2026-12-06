import { z } from "zod"
import { content, frame, nonEmptyString, named, region } from "./common"

export const datasheetImageProps = frame.extend({ src: nonEmptyString })
const finite = z.number().finite()
const viewport = z
  .object({ minX: finite, minY: finite, maxX: finite, maxY: finite })
  .refine(
    (v) => v.minX < v.maxX && v.minY < v.maxY,
    "Use an increasing viewport on both axes",
  )

export const datasheetSchematicProps = frame
  .extend({
    children: content,
    showComponentValues: z.boolean().optional(),
    combineEquivalentPins: z.boolean().optional(),
    /** Draw the named group's circuit inside each chip, e.g. { U1: "die" }. */
    internalSchematicGroupByChip: z
      .record(nonEmptyString, nonEmptyString)
      .optional(),
    /** Surround the internal schematic with a box or show just the package pins. */
    packageOutlineStyle: z.enum(["box", "pins_only"]).optional(),
    pinStates: z
      .array(
        z.object({
          pin: nonEmptyString,
          low: nonEmptyString,
          high: nonEmptyString,
          /** CSS color for the high/low text and the step drawn next to the pin. */
          color: z.string().trim().min(1).optional(),
        }),
      )
      .optional(),
    aspectRatio: finite.positive().optional(),
    viewport: viewport.optional(),
    labelWeight: z.enum(["normal", "bold"]).optional(),
  })
  .refine(
    (s) =>
      !s.packageOutlineStyle ||
      Object.keys(s.internalSchematicGroupByChip ?? {}).length > 0,
    {
      path: ["packageOutlineStyle"],
      message: "Specify the chip and its internal schematic group first",
    },
  )

export const datasheetPinoutProps = named.extend({
  caption: nonEmptyString,
  /** [pin number, pin name, electrical type, function] */
  pins: z
    .array(
      z.tuple([
        z.number().int().positive(),
        nonEmptyString,
        nonEmptyString,
        nonEmptyString,
      ]),
    )
    .min(2),
  view: z.enum(["top", "bottom"]).default("top"),
  outline: z.enum(["dip", "small_outline"]).optional(),
  packageLabels: z.array(nonEmptyString).min(1).optional(),
  numbered: z.boolean().optional(),
  showTable: z.boolean().default(true),
})

const axis = z.object({
  label: nonEmptyString,
  domain: z
    .tuple([finite, finite])
    .refine(([low, high]) => low < high, "Use an increasing domain")
    .optional(),
  ticks: z.array(finite).min(2).optional(),
})
export const datasheetPlotProps = named.extend({
  caption: nonEmptyString,
  x: axis,
  y: axis,
  series: z
    .array(
      z.object({
        name: nonEmptyString,
        points: z.array(z.tuple([finite, finite])).min(2),
      }),
    )
    .min(1),
  legend: z.enum(["below", "top_left", "top_right"]).optional(),
  numbered: z.boolean().optional(),
  region: region.optional(),
})
