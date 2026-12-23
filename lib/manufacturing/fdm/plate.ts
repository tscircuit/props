import { elementChildren } from "lib/common/elementChildren"
import { z } from "zod"
import { identifier, slicerEngineName } from "./settings"

/** Names of printer, filament and process presets supplied by the host. */
export const manufacturingFdmProfile = z
  .object({
    printer: identifier,
    filament: identifier,
    process: identifier,
  })
  .strict()

const plate = z
  .object({
    name: identifier,
    profile: manufacturingFdmProfile,
    /** Overrides defaultSlicerEngine for this plate only. */
    slicerEngine: slicerEngineName.optional(),
  })
  .strict()

/** One machine job. Use partRef for a single unmodified part or place
 * individual manufacturing.fdm.part children on the same plate.
 */
export const manufacturingFdmPlateProps = z.union([
  plate.extend({ partRef: identifier, children: z.never().optional() }),
  plate.extend({ children: elementChildren, partRef: z.never().optional() }),
])

export type ManufacturingFdmProfile = z.input<typeof manufacturingFdmProfile>
export type ManufacturingFdmPlateProps = z.input<
  typeof manufacturingFdmPlateProps
>
export type ManufacturingFdmPlatePropsInput = ManufacturingFdmPlateProps
