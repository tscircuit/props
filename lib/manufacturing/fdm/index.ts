import { manufacturingFdmModifierProps } from "./modifier"
import { manufacturingFdmPartProps } from "./part"
import { manufacturingFdmPlateProps } from "./plate"

export * from "./engine"
export * from "./modifier"
export * from "./part"
export * from "./plate"
export type { FdmSettings, SlicerEngineName } from "./settings"

export const manufacturingFdmProps = {
  plate: manufacturingFdmPlateProps,
  part: manufacturingFdmPartProps,
  modifier: manufacturingFdmModifierProps,
} as const
