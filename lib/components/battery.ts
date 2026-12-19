import { voltage } from "circuit-json"
import { z } from "zod"
import {
  commonComponentProps,
  lrPolarPins,
  type CommonComponentProps,
} from "lib/common/layout"
import {
  schematicOrientation,
  type SchematicOrientation,
} from "lib/common/schematicOrientation"
import { createConnectionsProp } from "lib/common/connectionsProp"
import type { Connections } from "lib/utility-types/connections-and-selectors"
import { expectTypesMatch } from "lib/typecheck"

const STRICT_NUMBER_PATTERN = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i

/** @deprecated use battery_capacity from circuit-json when circuit-json is updated */
const capacity = z
  .union([z.number(), z.string()])
  .transform((v, ctx) => {
    let parsed: number
    if (typeof v === "string") {
      const trimmed = v.trim()
      if (!trimmed.endsWith("mAh")) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Invalid capacity: string must end with "mAh"',
        })
        return z.NEVER
      }
      const numericPart = trimmed.slice(0, -3).trim()
      if (!STRICT_NUMBER_PATTERN.test(numericPart)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Invalid capacity",
        })
        return z.NEVER
      }
      parsed = Number(numericPart)
    } else {
      parsed = v
    }

    if (!Number.isFinite(parsed) || parsed < 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Capacity must be a non-negative finite number",
      })
      return z.NEVER
    }
    return parsed
  })
  .describe("Battery capacity in mAh")

export const batteryPins = lrPolarPins
export type BatteryPinLabels = (typeof batteryPins)[number]

export interface BatteryProps<PinLabel extends string = string>
  extends CommonComponentProps<PinLabel> {
  capacity?: number | string
  voltage?: number | string
  standard?: "AA" | "AAA" | "9V" | "CR2032" | "18650" | "C"
  schOrientation?: SchematicOrientation
  connections?: Connections<BatteryPinLabels>
}

export const batteryProps = commonComponentProps.extend({
  capacity: capacity.optional(),
  voltage: voltage.optional(),
  standard: z.enum(["AA", "AAA", "9V", "CR2032", "18650", "C"]).optional(),
  schOrientation: schematicOrientation.optional(),
  connections: createConnectionsProp(batteryPins).optional(),
})

expectTypesMatch<BatteryProps, z.input<typeof batteryProps>>(true)
