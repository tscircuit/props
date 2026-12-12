import { distance, layer_ref, route_hint_point } from "circuit-json"
import { z } from "zod"

export const routeHintPointProps = z.object({
  x: distance,
  y: distance,
  via: z.boolean().optional(),
  toLayer: layer_ref.optional(),
})

const traceHintPoint = route_hint_point
  .extend({
    toLayer: layer_ref.optional(),
  })
  .transform(({ toLayer, ...point }) => ({
    ...point,
    ...(toLayer !== undefined && point.to_layer === undefined
      ? { to_layer: toLayer }
      : {}),
  }))

export const traceHintProps = z.object({
  for: z
    .string()
    .optional()
    .describe(
      "Selector for the port you're targeting, not required if you're inside a trace",
    ),
  order: z.number().optional(),
  offset: traceHintPoint.optional(),
  offsets: z.array(traceHintPoint).optional(),
  traceWidth: z.number().optional(),
})

export type TraceHintProps = z.input<typeof traceHintProps>
