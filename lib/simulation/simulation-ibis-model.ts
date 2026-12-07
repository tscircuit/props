import { ibisModelDefinition } from "lib/common/ibis"
import { z } from "zod"

const [ibisModelWithAsset, ibisModelWithUrl] = ibisModelDefinition.options
const componentRef = z.string().min(1)

export const simulationIbisModelProps = z.union([
  z.strictObject({ ...ibisModelWithAsset.shape, componentRef }),
  z.strictObject({ ...ibisModelWithUrl.shape, componentRef }),
])

/**
 * Declares a model for an existing chip using either a project-relative ibisModelUrl or an ibisModelAsset.
 * @public
 */
export type SimulationIbisModelProps = z.input<typeof simulationIbisModelProps>
