import { distance } from "circuit-json"
import { pcbLayoutProps } from "lib/common/layout"
import { z } from "zod"
const positiveDistance = distance.pipe(z.number().finite().positive())

export const courtyardCircleProps = pcbLayoutProps
  .omit({ pcbRotation: true })
  .extend({
    radius: positiveDistance,
  })
export type CourtyardCircleProps = z.input<typeof courtyardCircleProps>
