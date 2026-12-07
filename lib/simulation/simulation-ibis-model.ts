import { ibisModelDefinition, type IbisModelDefinition } from "lib/common/ibis"
import { expectTypesMatch } from "lib/typecheck"
import { z } from "zod"

/** Declares a local IBIS model for an existing chip. */
export interface SimulationIbisModelProps extends IbisModelDefinition {
  /** Selector for exactly one source component in this subcircuit. */
  componentRef: string
}
export const simulationIbisModelProps = ibisModelDefinition
  .extend({ componentRef: z.string().min(1) })
  .strict()
expectTypesMatch<
  SimulationIbisModelProps,
  z.input<typeof simulationIbisModelProps>
>(true)
