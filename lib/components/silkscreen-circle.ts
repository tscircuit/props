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

export const silkscreenCircleProps = pcbLayoutProps
  .omit({ pcbRotation: true })
  .extend({
    isFilled: z.boolean().optional(),
    isOutline: z.boolean().optional(),
    strokeWidth: nonNegativeDistance.optional(),
    radius: positiveDistance,
  })
export type SilkscreenCircleProps = z.input<typeof silkscreenCircleProps>
