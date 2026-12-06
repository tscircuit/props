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

export const datasheetSchematicProps = frame.extend({
  children: content,
  showComponentValues: z.boolean().optional(),
  aspectRatio: finite.positive().optional(),
  viewport: viewport.optional(),
  labelWeight: z.enum(["normal", "bold"]).optional(),
})

export const datasheetPinStateProps = z.object({
  pin: nonEmptyString,
  lowLabel: nonEmptyString,
  highLabel: nonEmptyString,
  color: nonEmptyString.optional(),
})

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
  xAxis: axis,
  yAxis: axis,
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
