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

const BATTERY_CAPACITY_PATTERN =
  /^([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*mAh$/

/** @deprecated use battery_capacity from circuit-json when circuit-json is updated */
const capacity = z
  .union([z.number(), z.string()])
  .transform((v, ctx) => {
    if (typeof v === "number") {
      if (!Number.isFinite(v) || v < 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Capacity must be a non-negative finite number",
        })
        return z.NEVER
      }
      return v
    }
    const match = BATTERY_CAPACITY_PATTERN.exec(v.trim())
    if (!match) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Invalid capacity: expected a number or "<value>mAh"',
      })
      return z.NEVER
    }
    const num = Number(match[1])
    if (!Number.isFinite(num) || num < 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Capacity must be a non-negative finite number",
      })
      return z.NEVER
    }
    return num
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
