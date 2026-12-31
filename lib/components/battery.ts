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

/** @deprecated use battery_capacity from circuit-json when circuit-json is updated */
const capacityString = z
  .string()
  .trim()
  .regex(
    /^(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?\s*mAh$/,
    'Expected a positive battery capacity in mAh, e.g. 500 or "500mAh"',
  )
  .transform((v) => Number(v.slice(0, -3).trim()))

const capacity = z
  .union([z.number(), capacityString])
  .pipe(
    z
      .number()
      .finite("Battery capacity must be finite")
      .positive("Battery capacity must be greater than 0"),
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
