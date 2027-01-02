import { current, voltage } from "circuit-json"
import { z } from "zod"
import {
  type CommonComponentProps,
  commonComponentProps,
} from "lib/common/layout"
import {
  schematicOrientation,
  type SchematicOrientation,
} from "lib/common/schematicOrientation"
import { connectionTarget } from "lib/common/connectionsProp"
import { expectTypesMatch } from "lib/typecheck"
import type { Connections } from "lib/utility-types/connections-and-selectors"

// Reject unrelated unit suffixes before circuit-json parses the magnitude.
const scalar = (unit: string) =>
  z
    .union([
      z.number(),
      z
        .string()
        .trim()
        .regex(
          new RegExp(
            `^(?:[0-9]+(?:[.][0-9]*)?|[.][0-9]+)(?:[eE][+-]?[0-9]+)?\\s*(?:${unit})?$`,
          ),
        ),
    ])
    .transform((v) =>
      typeof v === "string" && !Number.isNaN(Number(v)) ? Number(v) : v,
    )

/**
 * Pin labels for fuse component
 */
export const fusePinLabels = ["pin1", "pin2"] as const

export type FusePinLabels = (typeof fusePinLabels)[number]

export interface FuseProps<PinLabel extends string = string>
  extends CommonComponentProps<PinLabel> {
  /**
   * Current rating of the fuse in amperes
   */
  currentRating: number | string

  /**
   * Voltage rating of the fuse
   */
  voltageRating?: number | string

  /**
   * Whether to show ratings on schematic
   */
  schShowRatings?: boolean

  schOrientation?: SchematicOrientation

  /**
   * Connections to other components
   */
  connections?: Connections<PinLabel>
}

/**
 * Schema for validating fuse props
 */
export const fuseProps = commonComponentProps.extend({
  currentRating: scalar("[fpnuµμmkKMG]?A")
    .pipe(current)
    .pipe(z.number().finite().positive()),
  voltageRating: scalar("[fpnuµμmkKMG]?V")
    .pipe(voltage)
    .pipe(z.number().finite().positive())
    .optional(),
  schShowRatings: z.boolean().optional(),
  schOrientation: schematicOrientation.optional(),
  connections: z.record(z.string(), connectionTarget.optional()).optional(),
})

export type InferredFuseProps = z.input<typeof fuseProps>
expectTypesMatch<FuseProps, InferredFuseProps>(true)
