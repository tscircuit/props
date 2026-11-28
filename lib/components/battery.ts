import { voltage } from "circuit-json"
import { createConnectionsProp } from "lib/common/connectionsProp"
import {
  type CommonComponentProps,
  commonComponentProps,
  lrPolarPins,
} from "lib/common/layout"
import {
  type SchematicOrientation,
  schematicOrientation,
} from "lib/common/schematicOrientation"
import { expectTypesMatch } from "lib/typecheck"
import type { Connections } from "lib/utility-types/connections-and-selectors"
import { z } from "zod"

/** @deprecated use battery_capacity from circuit-json when circuit-json is updated */
const batteryCapacityPattern =
  /^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+))\s*(mAh|Ah)?\s*$/

const capacity = z
  .union([z.number(), z.string()])
  .transform((val, ctx) => {
    if (typeof val === "number") return val
    const match = batteryCapacityPattern.exec(val)
    if (!match) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message:
          'Expected battery capacity as a positive number in mAh or a string such as "500mAh" or "2Ah"',
      })
      return z.NEVER
    }
    const [, magnitude, unit] = match
    const numericCapacity = Number(magnitude)
    return unit === "Ah" ? numericCapacity * 1000 : numericCapacity
  })
  .pipe(
    z
      .number()
      .finite("Battery capacity must be finite")
      .positive("Battery capacity must be positive"),
  )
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
