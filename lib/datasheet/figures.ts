import { z } from "zod"
import { content, frame, label, named, region } from "./common"

export const datasheetImageProps = frame.extend({ src: label })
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
    appearance: z.enum(["print", "standard"]).optional(),
    layout: z.enum(["native", "signal-flow"]).optional(),
    showComponentValues: z.boolean().optional(),
    combineEquivalentPins: z.boolean().optional(),
    /** Map a package designator to the name of its functional circuit group. */
    expand: z.record(label, label).optional(),
    packageOutline: z.enum(["box", "pins"]).optional(),
    pinStates: z
      .array(
        z.object({
          pin: label,
          low: label,
          high: label,
          color: label.optional(),
        }),
      )
      .optional(),
    aspectRatio: finite.positive().optional(),
    viewport: viewport.optional(),
    labelWeight: z.enum(["normal", "bold"]).optional(),
  })
  .superRefine((s, ctx) => {
    const layout =
      s.layout ?? (s.appearance === "print" ? "signal-flow" : "native")
    if (layout !== "signal-flow") {
      for (const key of ["expand", "pinStates"] as const)
        if (s[key] && Object.keys(s[key]).length)
          ctx.addIssue({
            code: "custom",
            path: [key],
            message: "This option requires signal-flow layout",
          })
    }
    if (s.packageOutline && !Object.keys(s.expand ?? {}).length)
      ctx.addIssue({
        code: "custom",
        path: ["packageOutline"],
        message: "Select a package with expand first",
      })
  })

export const datasheetPinoutProps = named.extend({
  caption: label,
  /** [pin number, pin name, electrical type, function] */
  pins: z
    .array(z.tuple([z.number().int().positive(), label, label, label]))
    .min(2),
  view: z.enum(["top", "bottom"]).default("top"),
  outline: z.enum(["dip", "small_outline"]).optional(),
  packageLabels: z.array(label).min(1).optional(),
  numbered: z.boolean().optional(),
  showTable: z.boolean().default(true),
})

const axis = z.object({
  label,
  domain: z
    .tuple([finite, finite])
    .refine(([low, high]) => low < high, "Use an increasing domain")
    .optional(),
  ticks: z.array(finite).min(2).optional(),
})
export const datasheetPlotProps = named.extend({
  caption: label,
  x: axis,
  y: axis,
  series: z
    .array(
      z.object({
        name: label,
        points: z.array(z.tuple([finite, finite])).min(2),
      }),
    )
    .min(1),
  legend: z.enum(["below", "top-left", "top-right"]).optional(),
  numbered: z.boolean().optional(),
  region: region.optional(),
})
