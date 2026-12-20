import { distance } from "circuit-json"
import { pcbLayoutProps } from "lib/common/layout"
import { z } from "zod"
const positiveDistance = distance.pipe(z.number().finite().positive())
const nonNegativeDistance = distance.pipe(z.number().finite().nonnegative())

export const courtyardPillProps = pcbLayoutProps
  .omit({ pcbRotation: true })
  .extend({
    width: positiveDistance,
    height: positiveDistance,
    radius: nonNegativeDistance,
  })
export type CourtyardPillProps = z.input<typeof courtyardPillProps>
