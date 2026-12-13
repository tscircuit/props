import { distance, type Distance } from "lib/common/distance"
import { signalBitRate, signalDurationOrUi } from "lib/common/signal-integrity"
import { expectTypesMatch } from "lib/typecheck"
import type { ReactNode } from "react"
import { z } from "zod"

/**
 * One coupled SI test at one IBIS corner, ideal die rails with
 * package parasitics, and configurable aggressors. Other unlisted nets remain
 * passive. Core renders the simulation block. The simulation consumer validates
 * aggressor states against the board and its IBIS models.
 */
export interface PcbTransientChannelSimulationProps {
  /** Required when the board contains more than one SI block. */
  name?: string
  /** Default signal bit rate. Raw and parsed numbers are bit/s. */
  bitRate: string | number
  /** Positive, finite time or UI. Parsed times are milliseconds; UI stays a normalized string like offset, for core to resolve at the block bit rate. Absent stays absent for the pipeline to choose automatically; present is an explicit recording bound. */
  duration?: string | number
  /** Treat unrouted traces as ideal connections instead of reporting an error. Default: false. */
  allowUnroutedTraces?: boolean
  /**
   * Maximum XY gap between the bounding boxes of the channel copper and nearby
   * copper. A gap at the limit is included. Numbers are in millimeters; lengths
   * with units are also accepted. At zero, the boxes must touch or overlap.
   * If omitted, the signal-integrity pipeline defaults to 32 mm.
   */
  nearbyCopperInclusionDistance?: Distance
  /**
   * Drive pattern for aggressors. Aggressors are output-capable pins coupled to
   * the simulation's channels, excluding the driver pins of all channels in
   * that simulation. Accepts a string after trimming, using channel
   * pattern syntax. "0" and "1" drive quiet low and high, while "prbs7",
   * "clock", or switching bits drive transitions. The channels keep their own
   * `pattern` and `driverDisabled` settings. Absent stays absent without a
   * default for the simulation consumer to interpret.
   */
  aggressorPattern?: string
  /**
   * Optional boolean. When true, tri-state every aggressor (high impedance) and
   * ignore `aggressorPattern`. Every aggressor's IBIS model must support
   * disabling its output. Explicit false is preserved and leaves
   * `aggressorPattern` in effect if supplied. Absent stays absent without a
   * default for the simulation consumer to interpret.
   */
  aggressorDisabled?: boolean
  /**
   * IBIS column used for every buffer: "typical" uses `typ`, "minimum" uses
   * `min` and "maximum" uses `max`. A value the IBIS file leaves as NA uses
   * its `typ` column. Default: "typical".
   */
  ibisCorner?: "typical" | "minimum" | "maximum"
  /**
   * Also record every receiver waveform at the receiver's die: the IBIS die
   * pad behind the package R, L and C, against the die ground reference.
   * Default: false, receivers are recorded at their PCB pins only.
   */
  probeAtReceiverDie?: boolean
  children?: ReactNode
}

/** Parses the props for one PCB transient channel simulation. */
export const pcbTransientChannelSimulationProps = z.object({
  name: z.string().trim().optional(),
  bitRate: signalBitRate,
  duration: signalDurationOrUi.optional(),
  allowUnroutedTraces: z.boolean().default(false),
  nearbyCopperInclusionDistance: distance
    .pipe(z.number().nonnegative().finite())
    .optional(),
  aggressorPattern: z.string().trim().optional(),
  aggressorDisabled: z.boolean().optional(),
  ibisCorner: z.enum(["typical", "minimum", "maximum"]).optional(),
  probeAtReceiverDie: z.boolean().optional(),
  children: z.custom<ReactNode>().optional(),
})

expectTypesMatch<
  PcbTransientChannelSimulationProps,
  z.input<typeof pcbTransientChannelSimulationProps>
>(true)
