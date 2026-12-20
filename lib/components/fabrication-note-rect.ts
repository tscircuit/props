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

export const fabricationNoteRectProps = pcbLayoutProps
  .omit({ pcbRotation: true })
  .extend({
    width: positiveDistance,
    height: positiveDistance,
    strokeWidth: nonNegativeDistance.optional(),
    isFilled: z.boolean().optional(),
    hasStroke: z.boolean().optional(),
    isStrokeDashed: z.boolean().optional(),
    color: z.string().optional(),
    cornerRadius: nonNegativeDistance.optional(),
  })
export type FabricationNoteRectProps = z.input<typeof fabricationNoteRectProps>
