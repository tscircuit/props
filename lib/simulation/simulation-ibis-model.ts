import {
  type IbisModelDefinition,
  ibisModelDefinition,
  refineIbisModelSource,
} from "lib/common/ibis"
import { expectTypesMatch } from "lib/typecheck"
import { z } from "zod"

/**
 * Attach an IBIS model to the chip selected by `componentRef`.
 * Rendering never fetches or converts the source.
 *
 * Use `ibisModelUrl` for a hosted .ibs URL or a project-relative .ibs path.
 * Provide exactly one of `ibisModelUrl` and the legacy `ibisModelAsset`.
 * Set `ibisComponentName` to the vendor [Component] name and
 * `ibisPinNameToPortLabel` to map vendor pin numbers to chip port labels.
 * Use `ibisPinNameToModelName` to select a model for a pin with several choices
 * and `ibisPinNameToReferencePortLabels` to bind its reference ports.
 */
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
