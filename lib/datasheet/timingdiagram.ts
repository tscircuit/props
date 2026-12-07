import { z } from "zod"
import { content, nonEmptyString } from "./common"

const time = z.number().finite().nonnegative()
const diagram = z.object({
  name: nonEmptyString,
  children: content,
  caption: nonEmptyString.optional(),
  numbered: z.boolean().optional(),
  signalHeight: z.number().finite().positive().optional(),
  rowGap: z.number().finite().nonnegative().optional(),
})

/** Sample times are in the enclosing diagram's time unit. */
export const datasheetTimingDiagramAnalogWaveformProps = z
  .object({
    name: nonEmptyString,
    unit: nonEmptyString.optional(),
    range: z.tuple([z.number().finite(), z.number().finite()]).optional(),
    points: z.array(z.tuple([time, z.number().finite()])).min(1),
  })
  .superRefine(({ range, points }, ctx) => {
    if (range && range[0] >= range[1]) {
      ctx.addIssue({
        code: "custom",
        path: ["range"],
        message: "Waveform range must increase",
      })
    }
    for (const [i, [at, value]] of points.entries()) {
      if (i === 0 ? at !== 0 : at <= points[i - 1]![0]) {
        ctx.addIssue({
          code: "custom",
          path: ["points", i, 0],
          message: "Start at zero and supply samples in increasing time order",
        })
      }
      if (range && (value < range[0] || value > range[1])) {
        ctx.addIssue({
          code: "custom",
          path: ["points", i, 1],
          message: "Sample value is outside the waveform range",
        })
      }
    }
  })

/** Relative diagrams span 0–100. A calibrated diagram has a duration in its timeUnit. */
export const datasheetTimingDiagramProps = z.discriminatedUnion("timeUnit", [
  diagram.extend({ timeUnit: z.literal("%"), duration: z.never().optional() }),
  diagram.extend({
    timeUnit: z.enum(["s", "ms", "us", "ns"]),
    duration: time.positive(),
  }),
])

export type DatasheetTimingDiagramProps = z.infer<
  typeof datasheetTimingDiagramProps
>
export type DatasheetTimingDiagramAnalogWaveformProps = z.infer<
  typeof datasheetTimingDiagramAnalogWaveformProps
>
