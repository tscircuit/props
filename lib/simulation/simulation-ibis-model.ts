import {
  type IbisModelDefinition,
  ibisModelDefinition,
  refineIbisModelSource,
} from "lib/common/ibis"
import { expectTypesMatch } from "lib/typecheck"
import { z } from "zod"

/** Declares a model for an existing chip. Rendering never fetches or converts the source. */
export interface SimulationIbisModelProps extends IbisModelDefinition {
  /** Selector for exactly one source component in this subcircuit. */
  componentRef: string
}
export const simulationIbisModelProps = ibisModelDefinition
  .innerType()
  .extend({ componentRef: z.string().min(1) })
  .strict()
  .superRefine(refineIbisModelSource)
expectTypesMatch<
  SimulationIbisModelProps,
  z.input<typeof simulationIbisModelProps>
>(true)
