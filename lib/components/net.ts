import { current, distance, resistance, voltage } from "circuit-json"
import { z } from "zod"
import type { Distance } from "lib/common/distance"
import { expectTypesMatch } from "lib/typecheck"

// The general SI parser also accepts unrelated unit suffixes. Reject those
// before conversion so a mistaken time or power rating cannot set the budget.
const scalar = (unit: string) =>
  z
    .union([
      z.number(),
      z
        .string()
        .trim()
        .regex(
          new RegExp(
            "^(?:[0-9]+(?:[.][0-9]*)?|[.][0-9]+)(?:[eE][+-]?[0-9]+)?\\s*(?:" +
              unit +
              ")?$",
          ),
        ),
    ])
    .transform((v) =>
      typeof v === "string" && Number.isFinite(Number(v)) ? Number(v) : v,
    )
const positive = z.number().finite().positive()

/** Configuration for a named electrical net. */
export interface NetProps {
  name: string
  connectsTo?: string | string[]
  routingPhaseIndex?: number | null
  highlightColor?: string
  isPowerNet?: boolean
  isGroundNet?: boolean
  /** Operating voltage in V, e.g. "9V". Inrush checks assume charging from 0 V. */
  nominalVoltage?: number | string
  /** Maximum current for charging capacitors after other loads, in A. Zero means none available. */
  maxChargingCurrent?: number | string
  /** Maximum voltage rise rate on this net in V/s, e.g. "0.5V/ms". */
  maxSlewRate?: number | string
  /** Minimum series resistance in ohms throughout charging, with no bypass. */
  minPrechargeResistance?: number | string
  nominalTraceWidth?: Distance
  // Minimum edge-to-edge clearance from a trace to a different net's trace,
  // pad, or via copper on a shared layer. Numbers are mm. Use the largest
  // applicable existing minimum or requirement from either net.
  minTraceClearance?: Distance
}

/** Parse net constraints into SI units and leave unspecified limits absent. */
export const netProps = z.object({
  name: z.string(),
  connectsTo: z.string().or(z.array(z.string())).optional(),
  routingPhaseIndex: z.number().nullable().optional(),
  highlightColor: z.string().optional(),
  isPowerNet: z.boolean().optional(),
  isGroundNet: z.boolean().optional(),
  nominalVoltage: scalar("[munµμk]?V").pipe(voltage).pipe(positive).optional(),
  maxChargingCurrent: scalar("[munµμk]?A")
    .pipe(current)
    .pipe(z.number().finite().nonnegative())
    .optional(),
  maxSlewRate: scalar("V/(?:s|ms|us|µs|μs)")
    .transform((value) => {
      if (typeof value === "number") return value
      const [volts, unit] = value.split("V/")
      return (
        Number(volts) * (unit === "ms" ? 1e3 : unit && unit !== "s" ? 1e6 : 1)
      )
    })
    .pipe(positive)
    .optional(),
  minPrechargeResistance: scalar("[mkM]?(?:ohm|Ω)")
    .pipe(resistance)
    .pipe(positive)
    .optional(),
  nominalTraceWidth: distance.optional(),
  minTraceClearance: distance
    .pipe(z.number().finite().nonnegative())
    .optional(),
})

type InferredNetProps = z.input<typeof netProps>
expectTypesMatch<NetProps, InferredNetProps>(true)
