import { ibisModelDefinition } from "lib/common/ibis"
import { z } from "zod"

const [ibisModelWithAsset, ibisModelWithUrl] = ibisModelDefinition.options
const componentRef = z.string().min(1)

export const simulationIbisModelProps = z.union([
  z.strictObject({ ...ibisModelWithAsset.shape, componentRef }),
  z.strictObject({ ...ibisModelWithUrl.shape, componentRef }),
])

/**
 * Attach an IBIS model to the chip selected by `componentRef`.
 *
 * Use `ibisModelUrl` for a project-relative .ibs path or `ibisModelAsset`
 * for the legacy asset object. Set only one of the two.
 * Set `ibisComponentName` to the vendor [Component] name and
 * `ibisPinNameToPortLabel` to map vendor pin numbers to chip port labels.
 * Use `ibisPinNameToModelName` to select a model for a pin with several choices
 * and `ibisPinNameToReferencePortLabels` to bind its reference ports.
 *
 * @public
 */
export type SimulationIbisModelProps = z.input<typeof simulationIbisModelProps>
