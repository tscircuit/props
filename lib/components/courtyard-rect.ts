import { distance } from "circuit-json"
import { pcbLayoutProps } from "lib/common/layout"
import { z } from "zod"

const positiveDistance = distance.pipe(z.number().finite().positive())
const nonNegativeDistance = distance.pipe(z.number().finite().nonnegative())

export const courtyardRectProps = pcbLayoutProps.extend({
  width: positiveDistance,
  height: positiveDistance,
  strokeWidth: nonNegativeDistance.optional(),
  isFilled: z.boolean().optional(),
  hasStroke: z.boolean().optional(),
  isStrokeDashed: z.boolean().optional(),
  color: z.string().optional(),
})
export type CourtyardRectProps = z.input<typeof courtyardRectProps>
