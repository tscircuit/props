import { signalTimeOrUi } from "lib/common/signal-integrity"
import { expectTypesMatch } from "lib/typecheck"
import { z } from "zod"

/** Eye diagram of the driven channels in a simulation.pcbtransientchannelsimulation: all of them by default, or the ones in channelRef. Quiet channels (driverDisabled or a constant pattern) have no eye and are skipped. Each eye uses its channel's bit rate as the unit interval; rendering belongs to core. */
export interface SimulationEyeDiagramProps {
  name: string
  /** Name of the simulation.pcbtransientchannelsimulation to read. */
  simulationRef: string
  /** Names of simulation.pcbdriverreceiverchannel elements to include. Omitted: every driven channel. */
  channelRef?: string[]
  /** Eye window start in milliseconds or UI. Parsed times are milliseconds; UI stays a normalized string for core to resolve at each channel's bit rate. Omitted: core skips the startup settling. */
  startTime?: string | number
  /** Eye window end in milliseconds or UI. Omitted: the end of the simulation. */
  endTime?: string | number
}

export const simulationEyeDiagramProps = z
  .object({
    name: z.string().trim().min(1),
    simulationRef: z.string().trim().min(1),
    channelRef: z.array(z.string().trim().min(1)).optional(),
    startTime: signalTimeOrUi.optional(),
    endTime: signalTimeOrUi.optional(),
  })
  .superRefine((value, ctx) => {
    if (
      typeof value.startTime === "number" &&
      typeof value.endTime === "number" &&
      value.endTime <= value.startTime
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["endTime"],
        message: "endTime must be greater than startTime",
      })
    }
  })

expectTypesMatch<
  SimulationEyeDiagramProps,
  z.input<typeof simulationEyeDiagramProps>
>(true)
