import { layer_ref } from "circuit-json"
import { z } from "zod"
import { distance } from "./distance"

const coordinate = distance.refine(Number.isFinite, "Coordinate must be finite")
const position = z.object({ x: coordinate, y: coordinate })
const positiveDistance = distance.refine(
  (value) => Number.isFinite(value) && value > 0,
  "Distance must be positive and finite",
)
const routePoint = z.discriminatedUnion("route_type", [
  z.object({
    route_type: z.literal("wire"),
    x: coordinate,
    y: coordinate,
    width: positiveDistance,
    width_interpolation_mode: z
      .enum(["linear", "quadratic"])
      .optional()
      .describe("Interpolate width from this point to the next wire point."),
    layer: layer_ref,
  }),
  z.object({
    route_type: z.literal("via"),
    x: coordinate,
    y: coordinate,
    from_layer: layer_ref,
    to_layer: layer_ref,
    via_diameter: positiveDistance.optional(),
    via_hole_diameter: positiveDistance.optional(),
  }),
  z.object({
    route_type: z.literal("through_pad"),
    start: position,
    end: position,
    width: positiveDistance,
    start_layer: layer_ref,
    end_layer: layer_ref,
  }),
])

/**
 * A saved route from a selected port to a fanout exit. Points are in the
 * fanout's local PCB frame, in mm: +X right, +Y up, right-handed with +Z
 * above the board. They are points (placement adds translation), not
 * directions. Numeric distances are mm; unit strings are parsed to mm.
 * A wire point's optional width_interpolation_mode interpolates its width to
 * the next wire point's width. Omitted means the existing constant-width
 * behavior; there are no aliases or migration requirements. Interpolation
 * must end at a distinct wire point on the same layer. Layers are physical
 * board layers, independent of placement. Either endpoint may be a via or
 * a through_pad crossing existing copper. Core checks placement legality
 * (including allowViaInPad).
 */
export const fanoutTracePath = z.object({
  connection: z.string().min(1),
  route: z
    .array(routePoint)
    .min(2)
    .superRefine((route, ctx) => {
      let previousEndLayer: z.infer<typeof layer_ref> | undefined
      for (const [index, point] of route.entries()) {
        if (point.route_type === "wire" && point.width_interpolation_mode) {
          const next = route[index + 1]
          if (
            next?.route_type !== "wire" ||
            next.layer !== point.layer ||
            (next.x === point.x && next.y === point.y)
          ) {
            ctx.addIssue({
              code: "custom",
              path: [index, "width_interpolation_mode"],
              message:
                "Width interpolation requires a distinct next wire point on the same layer",
            })
          }
        }
        const [startLayer, endLayer] =
          point.route_type === "wire"
            ? [point.layer, point.layer]
            : point.route_type === "via"
              ? [point.from_layer, point.to_layer]
              : [point.start_layer, point.end_layer]
        if (index > 0 && startLayer !== previousEndLayer) {
          ctx.addIssue({
            code: "custom",
            message: "A fanout trace path must have continuous layers",
          })
        }
        previousEndLayer = endLayer
      }
    }),
})

export type FanoutTracePath = z.input<typeof fanoutTracePath>
