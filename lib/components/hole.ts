import { type Distance, distance } from "lib/common/distance"
import { type PcbLayoutProps, pcbLayoutProps } from "lib/common/layout"
import { expectTypesMatch } from "lib/typecheck"
import { z } from "zod"

const DIMENSION_MATCH_EPSILON_MM = 1e-6

const isFinitePositive = (value: number): boolean =>
  Number.isFinite(value) && value > 0

const positiveHoleDistance = distance.refine(isFinitePositive, {
  message: "Hole dimension must be a finite positive distance",
})

export interface CircleHoleProps extends PcbLayoutProps {
  name?: string
  shape?: "circle"
  diameter?: Distance
  holeDiameter?: Distance
  radius?: Distance
  solderMaskMargin?: Distance
  coveredWithSolderMask?: boolean
}

export interface PillHoleProps extends PcbLayoutProps {
  name?: string
  shape: "pill"
  width: Distance
  height: Distance
  solderMaskMargin?: Distance
  coveredWithSolderMask?: boolean
}

export interface OvalHoleProps extends PcbLayoutProps {
  name?: string
  shape: "oval"
  width: Distance
  height: Distance
  solderMaskMargin?: Distance
  coveredWithSolderMask?: boolean
}

export interface RectHoleProps extends PcbLayoutProps {
  name?: string
  shape: "rect"
  width: Distance
  height: Distance
  solderMaskMargin?: Distance
  coveredWithSolderMask?: boolean
}

export type HoleProps =
  | CircleHoleProps
  | PillHoleProps
  | OvalHoleProps
  | RectHoleProps

const circleHoleProps = pcbLayoutProps
  .extend({
    name: z.string().optional(),
    shape: z.literal("circle").optional(),
    diameter: positiveHoleDistance.optional(),
    holeDiameter: positiveHoleDistance.optional(),
    radius: positiveHoleDistance.optional(),
    solderMaskMargin: distance.optional(),
    coveredWithSolderMask: z.boolean().optional(),
  })
  .superRefine((d, ctx) => {
    if (
      d.diameter === undefined &&
      d.holeDiameter === undefined &&
      d.radius === undefined
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["diameter"],
        message: "Circle hole requires diameter, holeDiameter, or radius",
      })
      return
    }

    if (
      d.diameter !== undefined &&
      d.holeDiameter !== undefined &&
      Math.abs(d.diameter - d.holeDiameter) > DIMENSION_MATCH_EPSILON_MM
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["holeDiameter"],
        message: "diameter and holeDiameter must match when both are specified",
      })
    }

    const resolvedDiameter = d.diameter ?? d.holeDiameter
    if (
      resolvedDiameter !== undefined &&
      d.radius !== undefined &&
      Math.abs(resolvedDiameter - 2 * d.radius) > DIMENSION_MATCH_EPSILON_MM
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["radius"],
        message:
          "radius must be half of diameter or holeDiameter when both are specified",
      })
    }

    const derivedDiameter =
      resolvedDiameter !== undefined ? resolvedDiameter : 2 * d.radius!
    if (!isFinitePositive(derivedDiameter)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["radius"],
        message: "Derived hole diameter must be a finite positive distance",
      })
    }

    const derivedRadius = d.radius ?? derivedDiameter / 2
    if (!isFinitePositive(derivedRadius)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: [d.diameter !== undefined ? "diameter" : "holeDiameter"],
        message: "Derived hole radius must be a finite positive distance",
      })
    }
  })
  .transform((d) => {
    const resolvedDiameter = d.diameter ?? d.holeDiameter
    const diameter =
      resolvedDiameter !== undefined ? resolvedDiameter : 2 * d.radius!
    const radius = d.radius ?? diameter / 2
    return {
      ...d,
      diameter,
      radius,
    }
  })

const pillHoleProps = pcbLayoutProps.extend({
  name: z.string().optional(),
  shape: z.literal("pill"),
  width: positiveHoleDistance,
  height: positiveHoleDistance,
  solderMaskMargin: distance.optional(),
  coveredWithSolderMask: z.boolean().optional(),
})

const ovalHoleProps = pcbLayoutProps.extend({
  name: z.string().optional(),
  shape: z.literal("oval"),
  width: positiveHoleDistance,
  height: positiveHoleDistance,
  solderMaskMargin: distance.optional(),
  coveredWithSolderMask: z.boolean().optional(),
})

const rectHoleProps = pcbLayoutProps.extend({
  name: z.string().optional(),
  shape: z.literal("rect"),
  width: positiveHoleDistance,
  height: positiveHoleDistance,
  solderMaskMargin: distance.optional(),
  coveredWithSolderMask: z.boolean().optional(),
})

export const holeProps = z.union([
  circleHoleProps,
  pillHoleProps,
  ovalHoleProps,
  rectHoleProps,
])

export type InferredHoleProps = z.input<typeof holeProps>

expectTypesMatch<HoleProps, InferredHoleProps>(true)
