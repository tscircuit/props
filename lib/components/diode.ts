import {
  type CommonComponentProps,
  commonComponentProps,
  lrPolarPins,
} from "lib/common/layout"
import { z } from "zod"
import { expectTypesMatch } from "lib/typecheck"
import {
  schematicOrientation,
  type SchematicOrientation,
} from "lib/common/schematicOrientation"
import { schematicPinLabel } from "lib/common/schematicPinLabel"

import {
  schematicSymbolSize,
  type SchematicSymbolSize,
} from "lib/common/schematicSize"

export const diodePins = lrPolarPins
export type DiodePinLabels = (typeof diodePins)[number]
export type DiodePinLabelsProp<PinLabel extends string = string> = Partial<
  Record<DiodePinLabels, PinLabel | PinLabel[] | readonly PinLabel[]>
>

const diodeConnectionKeys = z.enum([
  "anode",
  "cathode",
  "pin1",
  "pin2",
  "pos",
  "neg",
])

const connectionTarget = z
  .string()
  .or(z.array(z.string()).readonly())
  .or(z.array(z.string()))

const connectionsProp = z.record(diodeConnectionKeys, connectionTarget)

export const diodePinLabelsProp = z.record(
  z.enum(diodePins),
  schematicPinLabel
    .or(z.array(schematicPinLabel).readonly())
    .or(z.array(schematicPinLabel)),
)

const diodeVariant = z.enum([
  "standard",
  "schottky",
  "zener",
  "avalanche",
  "photo",
  "tvs",
])

export const diodeProps = commonComponentProps
  .extend({
    connections: connectionsProp.optional(),
    variant: diodeVariant.optional(),
    standard: z.boolean().optional(),
    schottky: z.boolean().optional(),
    zener: z.boolean().optional(),
    avalanche: z.boolean().optional(),
    photo: z.boolean().optional(),
    tvs: z.boolean().optional(),
    schOrientation: schematicOrientation.optional(),
    schSize: schematicSymbolSize.optional(),
    pinLabels: diodePinLabelsProp.optional(),
  })
  .superRefine((data, ctx) => {
    const enabledFlags = diodeVariant.options.filter((flag) => data[flag])

    if (enabledFlags.length > 1) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Exactly one diode variant must be enabled",
        path: [],
      })
      return z.INVALID
    }

    if (data.variant !== undefined) {
      if (enabledFlags.length === 1 && enabledFlags[0] !== data.variant) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Conflicting diode variant "${data.variant}" and "${enabledFlags[0]}" flag`,
          path: ["variant"],
        })
        return z.INVALID
      }

      if (data[data.variant] === false) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Conflicting diode variant "${data.variant}" with ${data.variant}=false`,
          path: [data.variant],
        })
        return z.INVALID
      }
    }
  })
  .transform((data) => {
    const enabledFlag = diodeVariant.options.find((flag) => data[flag])
    const resolvedVariant = enabledFlag ?? data.variant ?? "standard"

    return {
      ...data,
      variant: resolvedVariant,
      standard: resolvedVariant === "standard",
      schottky: resolvedVariant === "schottky",
      zener: resolvedVariant === "zener",
      avalanche: resolvedVariant === "avalanche",
      photo: resolvedVariant === "photo",
      tvs: resolvedVariant === "tvs",
    }
  })

export interface DiodeProps<PinLabel extends string = string>
  extends CommonComponentProps<PinLabel> {
  pinLabels?: DiodePinLabelsProp<PinLabel>
  connections?: {
    anode?: string | string[] | readonly string[]
    cathode?: string | string[] | readonly string[]
    pin1?: string | string[] | readonly string[]
    pin2?: string | string[] | readonly string[]
    pos?: string | string[] | readonly string[]
    neg?: string | string[] | readonly string[]
  }
  variant?: "standard" | "schottky" | "zener" | "avalanche" | "photo" | "tvs"
  standard?: boolean
  schottky?: boolean
  zener?: boolean
  avalanche?: boolean
  photo?: boolean
  tvs?: boolean
  schOrientation?: SchematicOrientation
  /** Select a compact schematic symbol; omitted, default, and md retain the standard symbol. */
  schSize?: SchematicSymbolSize
}

export type InferredDiodeProps = z.input<typeof diodeProps>
expectTypesMatch<InferredDiodeProps, DiodeProps>(true)
