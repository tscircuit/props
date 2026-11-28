import {
  type CommonComponentProps,
  commonComponentProps,
  lrPolarPins,
} from "lib/common/layout"
import {
  type SchematicOrientation,
  schematicOrientation,
} from "lib/common/schematicOrientation"
import { schematicPinLabel } from "lib/common/schematicPinLabel"
import { expectTypesMatch } from "lib/typecheck"
import { z } from "zod"

import {
  type SchematicSymbolSize,
  schematicSymbolSize,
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

const diodeVariants = [
  "standard",
  "schottky",
  "zener",
  "avalanche",
  "photo",
  "tvs",
] as const
const diodeVariant = z.enum(diodeVariants)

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
    const enabledFlags = diodeVariants.filter((v) => data[v] === true)

    if (enabledFlags.length > 1) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Exactly one diode variant must be enabled",
        path: [],
      })
      return
    }

    const activeFlag = enabledFlags[0]
    if (
      data.variant !== undefined &&
      activeFlag !== undefined &&
      data.variant !== activeFlag
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Conflicting diode variant "${data.variant}" and "${activeFlag}" flag`,
        path: ["variant"],
      })
      return
    }

    if (data.variant !== undefined && data[data.variant] === false) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Diode variant "${data.variant}" cannot have ${data.variant}=false`,
        path: [data.variant],
      })
    }
  })
  .transform((data) => {
    const activeFlag = diodeVariants.find((v) => data[v] === true)
    const variant = activeFlag ?? data.variant ?? "standard"
    return {
      ...data,
      variant,
      standard: variant === "standard",
      schottky: variant === "schottky",
      zener: variant === "zener",
      avalanche: variant === "avalanche",
      photo: variant === "photo",
      tvs: variant === "tvs",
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
