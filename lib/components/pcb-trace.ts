import {
  distance,
  layer_ref,
  pcb_trace_route_point,
  route_hint_point,
} from "circuit-json"
import { z } from "zod"

/** Accepts wire coordinates or complete Circuit JSON route points. */
export const pcbTraceProps = z.object({
  /** One net selector (e.g. "net.GND"), preserved as written. Omit for unassigned copper. */
  connectsTo: z
    .string()
    .regex(/^net\.[^\s.]+$/)
    .optional(),
  layer: layer_ref.optional(),
  thickness: distance.optional(),
  route: z.array(
    z.union([
      pcb_trace_route_point,
      // Keep malformed tagged points from falling back to coordinate shorthand.
      route_hint_point
        .pick({ x: true, y: true, trace_width: true })
        .strict(),
    ]),
  ),
})
export type PcbTraceProps = z.input<typeof pcbTraceProps>
