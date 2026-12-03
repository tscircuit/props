import { distance, frequency, ms } from "circuit-json"
import { connectionTarget } from "lib/common/connectionsProp"
import type { Distance } from "lib/common/distance"
import {
  type CommonComponentProps,
  commonComponentProps,
} from "lib/common/layout"
import {
  type SchematicPortArrangement,
  schematicPortArrangement as schematicPinArrangement,
} from "lib/common/schematicPinDefinitions"
import type { SchematicPinLabel } from "lib/common/schematicPinLabel"
import {
  type SchematicPinStyle,
  schematicPinStyle,
} from "lib/common/schematicPinStyle"
import {
  type PinLabelsProp,
  type SpiceModelElement,
  noConnectProp,
  pinLabelsProp,
} from "lib/components/chip"
import { expectTypesMatch } from "lib/typecheck"
import type { Connections } from "lib/utility-types/connections-and-selectors"
import { z } from "zod"

const spicemodelElement = z.custom<SpiceModelElement>(
  (element) =>
    Boolean(element) &&
    typeof element === "object" &&
    "type" in element &&
    "props" in element,
)

export interface RotarySwitchProps<
  PinLabel extends SchematicPinLabel = SchematicPinLabel,
> extends CommonComponentProps<PinLabel> {
  poles?: number
  positions: number
  pinLabels?: PinLabelsProp<SchematicPinLabel, PinLabel>
  showPinAliases?: boolean
  pcbPinLabels?: Record<string, string>
  noConnect?: readonly SchematicPinLabel[] | SchematicPinLabel[]
  connections?: Connections<PinLabel>
  schPinArrangement?: SchematicPortArrangement
  /** @deprecated Use schPinArrangement instead. */
  schPortArrangement?: SchematicPortArrangement
  schPinStyle?: SchematicPinStyle
  schWidth?: Distance
  schHeight?: Distance
  simPosition?: number
  simSwitchFrequency?: number | string
  simCloseAt?: number | string
  simOpenAt?: number | string
  simStartClosed?: boolean
  simStartOpen?: boolean
  spiceModel?: SpiceModelElement
}

export const rotarySwitchProps = commonComponentProps
  .extend({
    poles: z.number().int().min(1).optional().default(1),
    positions: z.number().int().min(2),
    pinLabels: pinLabelsProp.optional(),
    showPinAliases: z.boolean().optional(),
    pcbPinLabels: z.record(z.string(), z.string()).optional(),
    noConnect: noConnectProp.optional(),
    connections: z
      .custom<Connections>()
      .pipe(z.record(z.string(), connectionTarget))
      .optional(),
    schPinArrangement: schematicPinArrangement.optional(),
    schPortArrangement: schematicPinArrangement.optional(),
    schPinStyle: schematicPinStyle.optional(),
    schWidth: distance.optional(),
    schHeight: distance.optional(),
    simPosition: z.number().int().min(1).optional(),
    simSwitchFrequency: frequency.optional(),
    simCloseAt: ms.optional(),
    simOpenAt: ms.optional(),
    simStartClosed: z.boolean().optional(),
    simStartOpen: z.boolean().optional(),
    spiceModel: spicemodelElement.optional(),
  })
  .superRefine((props, ctx) => {
    if (
      props.simPosition !== undefined &&
      props.simPosition > props.positions
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["simPosition"],
        message: "simPosition must not exceed positions",
      })
    }
  })

export type InferredRotarySwitchProps = z.input<typeof rotarySwitchProps>
expectTypesMatch<RotarySwitchProps<string>, InferredRotarySwitchProps>(true)
