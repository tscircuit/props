import { ibisModelDefinition, type IbisModelDefinition } from "lib/common/ibis"
import { z } from "zod"

const [ibisModelWithAsset, ibisModelWithUrl] = ibisModelDefinition.options
const componentRef = z.string().min(1)

export const simulationIbisModelProps = z.union([
  z.strictObject({ ...ibisModelWithAsset.shape, componentRef }),
  z.strictObject({ ...ibisModelWithUrl.shape, componentRef }),
])

/** Declares a model for an existing chip using either a project-relative ibisModelUrl or an ibisModelAsset. */
export type SimulationIbisModelProps = IbisModelDefinition & {
  /** Selector for exactly one source component in this subcircuit. */
  componentRef: string
}
