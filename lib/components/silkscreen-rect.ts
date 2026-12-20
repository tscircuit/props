import { distance } from "circuit-json"
import { pcbLayoutProps } from "lib/common/layout"
import { z } from "zod"

const positiveDistance = distance.refine(
  (value) => Number.isFinite(value) && value > 0,
  "Distance must be a positive finite number",
)

const nonNegativeDistance = distance.refine(
  (value) => Number.isFinite(value) && value >= 0,
  "Distance must be a non-negative finite number",
)

export const silkscreenRectProps = pcbLayoutProps
  .omit({ pcbRotation: true })
  .extend({
    filled: z.boolean().default(true).optional(),
    stroke: z.enum(["dashed", "solid", "none"]).optional(),
    strokeWidth: nonNegativeDistance.optional(),
    width: positiveDistance,
    height: positiveDistance,
    cornerRadius: nonNegativeDistance.optional(),
  })
export type SilkscreenRectProps = z.input<typeof silkscreenRectProps>
