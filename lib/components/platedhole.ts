import { distance } from "circuit-json"
import type { PcbLayoutProps } from "lib/common/layout"
import { pcbLayoutProps } from "lib/common/layout"
import { type PortHints, portHints } from "lib/common/portHints"
import { point, type Point } from "lib/common/point"
import { expectTypesMatch } from "lib/typecheck"
import { z } from "zod"
import type { Distance } from "lib/common/distance"

export interface CirclePlatedHoleProps
  extends Omit<PcbLayoutProps, "pcbRotation" | "layer"> {
  name?: string
  connectsTo?: string | string[]
  shape: "circle"
  holeDiameter: number | string
  outerDiameter: number | string
  padDiameter?: number | string
  portHints?: PortHints
  solderMaskMargin?: Distance
  coveredWithSolderMask?: boolean
}

export interface OvalPlatedHoleProps extends Omit<PcbLayoutProps, "layer"> {
  name?: string
  connectsTo?: string | string[]
  shape: "oval"
  outerWidth: number | string
  outerHeight: number | string
  holeWidth: number | string
  holeHeight: number | string
  portHints?: PortHints
  solderMaskMargin?: Distance

  /** @deprecated use holeWidth */
  innerWidth?: number | string
  /** @deprecated use holeHeight */
  innerHeight?: number | string
  coveredWithSolderMask?: boolean
}

export interface PillPlatedHoleProps extends Omit<PcbLayoutProps, "layer"> {
  name?: string
  rectPad?: boolean
  connectsTo?: string | string[]
  shape: "pill"
  outerWidth: number | string
  outerHeight: number | string
  holeWidth: number | string
  holeHeight: number | string
  holeOffsetX?: number | string
  holeOffsetY?: number | string

  /** @deprecated use holeWidth */
  innerWidth?: number | string
  /** @deprecated use holeHeight */
  innerHeight?: number | string

  portHints?: PortHints
  solderMaskMargin?: Distance
  coveredWithSolderMask?: boolean
}

export interface CircularHoleWithRectPlatedProps
  extends Omit<PcbLayoutProps, "layer"> {
  name?: string
  connectsTo?: string | string[]
  shape: "circular_hole_with_rect_pad"
  holeDiameter: number | string
  rectPadWidth: number | string
  rectPadHeight: number | string
  rectBorderRadius?: number | string
  holeShape?: "circle"
  padShape?: "rect"
  portHints?: PortHints
  holeOffsetX?: number | string
  holeOffsetY?: number | string
  solderMaskMargin?: Distance
  coveredWithSolderMask?: boolean
}

export interface PillWithRectPadPlatedHoleProps
  extends Omit<PcbLayoutProps, "layer"> {
  name?: string
  connectsTo?: string | string[]
  shape: "pill_hole_with_rect_pad"
  holeShape?: "pill"
  padShape?: "rect"
  holeWidth: number | string
  holeHeight: number | string
  rectPadWidth: number | string
  rectPadHeight: number | string
  portHints?: PortHints
  holeOffsetX?: number | string
  holeOffsetY?: number | string
  rectBorderRadius?: number | string
  solderMaskMargin?: Distance
  coveredWithSolderMask?: boolean
}

export interface HoleWithPolygonPadPlatedHoleProps
  extends Omit<PcbLayoutProps, "pcbRotation" | "layer"> {
  name?: string
  connectsTo?: string | string[]
  shape: "hole_with_polygon_pad"
  holeShape: "circle" | "oval" | "pill" | "rotated_pill"
  holeDiameter?: number | string
  holeWidth?: number | string
  holeHeight?: number | string
  padOutline: Point[]
  holeOffsetX: number | string
  holeOffsetY: number | string
  portHints?: PortHints
  solderMaskMargin?: Distance
  coveredWithSolderMask?: boolean
}

export type PlatedHoleProps =
  | CirclePlatedHoleProps
  | OvalPlatedHoleProps
  | PillPlatedHoleProps
  | CircularHoleWithRectPlatedProps
  | PillWithRectPadPlatedHoleProps
  | HoleWithPolygonPadPlatedHoleProps

const DEFAULT_PIN_HEADER_HOLE_DIAMETER = "0.04in"
const DEFAULT_PIN_HEADER_OUTER_DIAMETER = "0.1in"

const inferPlatedHoleShapeAndDefaults = (rawProps: unknown): unknown => {
  if (!rawProps || typeof rawProps !== "object") return rawProps

  const props = { ...(rawProps as Record<string, unknown>) }

  if (props.shape !== undefined) return props

  if (props.padOutline !== undefined) {
    props.shape = "hole_with_polygon_pad"
    return props
  }

  if (props.rectPadWidth !== undefined || props.rectPadHeight !== undefined) {
    if (props.holeDiameter !== undefined) {
      props.shape = "circular_hole_with_rect_pad"
      return props
    }

    props.shape = "pill_hole_with_rect_pad"
    return props
  }

  if (
    props.outerDiameter !== undefined ||
    props.holeDiameter !== undefined ||
    props.padDiameter !== undefined
  ) {
    props.shape = "circle"
    return props
  }

  if (props.outerWidth !== undefined || props.outerHeight !== undefined) {
    props.shape = props.rectPad === true ? "pill" : "oval"
    return props
  }

  props.shape = "circle"
  props.holeDiameter = DEFAULT_PIN_HEADER_HOLE_DIAMETER
  props.outerDiameter = DEFAULT_PIN_HEADER_OUTER_DIAMETER
  return props
}

const distanceHiddenUndefined = z
  .custom<z.input<typeof distance>>()
  .superRefine((val, ctx) => {
    if (val === undefined) return
    const parsed = distance.safeParse(val)
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        ctx.addIssue(issue)
      }
      return
    }
    if (!Number.isFinite(parsed.data)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Expected a valid finite distance",
      })
    }
  })
  .transform((a) => {
    if (a === undefined) return undefined
    return distance.parse(a)
  })

const platedHolePropsByShape = z
  .discriminatedUnion("shape", [
    pcbLayoutProps.omit({ pcbRotation: true, layer: true }).extend({
      name: z.string().optional(),
      connectsTo: z.string().or(z.array(z.string())).optional(),
      shape: z.literal("circle"),
      holeDiameter: distance,
      outerDiameter: distance,
      padDiameter: distance.optional().describe("Diameter of the copper pad"),
      portHints: portHints.optional(),
      solderMaskMargin: distance.optional(),
      coveredWithSolderMask: z.boolean().optional(),
    }),
    pcbLayoutProps.omit({ layer: true }).extend({
      name: z.string().optional(),
      connectsTo: z.string().or(z.array(z.string())).optional(),
      shape: z.literal("oval"),
      outerWidth: distance,
      outerHeight: distance,
      holeWidth: distanceHiddenUndefined,
      holeHeight: distanceHiddenUndefined,
      innerWidth: distance.optional().describe("DEPRECATED use holeWidth"),
      innerHeight: distance.optional().describe("DEPRECATED use holeHeight"),
      portHints: portHints.optional(),
      solderMaskMargin: distance.optional(),
      coveredWithSolderMask: z.boolean().optional(),
    }),
    pcbLayoutProps.omit({ layer: true }).extend({
      name: z.string().optional(),
      connectsTo: z.string().or(z.array(z.string())).optional(),
      shape: z.literal("pill"),
      rectPad: z.boolean().optional(),
      outerWidth: distance,
      outerHeight: distance,
      holeWidth: distanceHiddenUndefined,
      holeHeight: distanceHiddenUndefined,
      innerWidth: distance.optional().describe("DEPRECATED use holeWidth"),
      innerHeight: distance.optional().describe("DEPRECATED use holeHeight"),
      portHints: portHints.optional(),
      holeOffsetX: distance.optional(),
      holeOffsetY: distance.optional(),
      solderMaskMargin: distance.optional(),
      coveredWithSolderMask: z.boolean().optional(),
    }),
    pcbLayoutProps.omit({ layer: true }).extend({
      name: z.string().optional(),
      connectsTo: z.string().or(z.array(z.string())).optional(),
      shape: z.literal("circular_hole_with_rect_pad"),
      holeDiameter: distance,
      rectPadWidth: distance,
      rectPadHeight: distance,
      rectBorderRadius: distance.optional(),
      holeShape: z.literal("circle").optional(),
      padShape: z.literal("rect").optional(),
      portHints: portHints.optional(),
      holeOffsetX: distance.optional(),
      holeOffsetY: distance.optional(),
      solderMaskMargin: distance.optional(),
      coveredWithSolderMask: z.boolean().optional(),
    }),
    pcbLayoutProps.omit({ layer: true }).extend({
      name: z.string().optional(),
      connectsTo: z.string().or(z.array(z.string())).optional(),
      shape: z.literal("pill_hole_with_rect_pad"),
      holeShape: z.literal("pill").optional(),
      padShape: z.literal("rect").optional(),
      holeWidth: distance,
      holeHeight: distance,
      rectPadWidth: distance,
      rectPadHeight: distance,
      rectBorderRadius: distance.optional(),
      portHints: portHints.optional(),
      holeOffsetX: distance.optional(),
      holeOffsetY: distance.optional(),
      solderMaskMargin: distance.optional(),
      coveredWithSolderMask: z.boolean().optional(),
    }),
    pcbLayoutProps.omit({ pcbRotation: true, layer: true }).extend({
      name: z.string().optional(),
      connectsTo: z.string().or(z.array(z.string())).optional(),
      shape: z.literal("hole_with_polygon_pad"),
      holeShape: z.enum(["circle", "oval", "pill", "rotated_pill"]),
      holeDiameter: distance.optional(),
      holeWidth: distance.optional(),
      holeHeight: distance.optional(),
      padOutline: z.array(point),
      holeOffsetX: distance,
      holeOffsetY: distance,
      portHints: portHints.optional(),
      solderMaskMargin: distance.optional(),
      coveredWithSolderMask: z.boolean().optional(),
    }),
  ])
  .transform((a) => {
    if ("innerWidth" in a && a.innerWidth !== undefined) {
      a.holeWidth ??= a.innerWidth
    }
    if ("innerHeight" in a && a.innerHeight !== undefined) {
      a.holeHeight ??= a.innerHeight
    }
    return a
  })
  .superRefine((a, ctx) => {
    if (a.shape === "oval" || a.shape === "pill") {
      if (a.holeWidth === undefined) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["holeWidth"],
          message: "holeWidth (or deprecated innerWidth) is required",
        })
      }
      if (a.holeHeight === undefined) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["holeHeight"],
          message: "holeHeight (or deprecated innerHeight) is required",
        })
      }
    } else if (a.shape === "hole_with_polygon_pad") {
      if (a.holeShape === "circle") {
        if (a.holeDiameter === undefined) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["holeDiameter"],
            message:
              'holeDiameter is required when holeShape is "circle" for hole_with_polygon_pad',
          })
        }
      } else {
        if (a.holeWidth === undefined) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["holeWidth"],
            message: `holeWidth is required when holeShape is "${a.holeShape}" for hole_with_polygon_pad`,
          })
        }
        if (a.holeHeight === undefined) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["holeHeight"],
            message: `holeHeight is required when holeShape is "${a.holeShape}" for hole_with_polygon_pad`,
          })
        }
      }
    }
  })

export const platedHoleProps = z.preprocess(
  inferPlatedHoleShapeAndDefaults,
  platedHolePropsByShape,
)

type InferredPlatedHoleProps = z.input<typeof platedHolePropsByShape>

expectTypesMatch<PlatedHoleProps, InferredPlatedHoleProps>(true)
