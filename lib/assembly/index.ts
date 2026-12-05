import { assemblyDrawingProps } from "./drawing"
import { assemblyCadAssemblyProps } from "./cadassembly"
import { assemblyCableProps } from "./cable"
import { assemblyCableBranchProps } from "./cablebranch"
import { assemblyCableWireProps } from "./cablewire"
import { assemblyBoltProps } from "./bolt"
import { assemblyFastenerProps } from "./fastener"
import { assemblyDeviceProps } from "./device"
import { assemblyPartProps } from "./part"
import { assemblyReferenceSurfaceProps } from "./referencesurface"
import { assemblyPrintedPartProps } from "./printedpart"
import { assemblyMotorProps } from "./motor"
import { assemblyScreenProps } from "./screen"
import { assemblyStickerProps } from "./sticker"
import { assemblySubassemblyProps } from "./subassembly"
import { assemblyExplosionProps } from "./explosion"

export * from "./bom"
export * from "./drawing"
export * from "./board-mounting"
export * from "./bolt"
export * from "./fastener"
export * from "./cable"
export * from "./cablebranch"
export * from "./cablewire"
export * from "./device"
export * from "./motor"
export {
  assemblyPartProps,
  type AssemblyPartProps,
  type AssemblyPartPropsInput,
} from "./part"
export type {
  AssemblyFaceMountProps,
  AssemblyMountOffset,
} from "./face-mounting"
export * from "./referencesurface"
export * from "./printedpart"
export * from "./screen"
export * from "./sticker"
export * from "./subassembly"
export * from "./cadassembly"
export * from "./explosion"

export const assemblyProps = {
  drawing: assemblyDrawingProps,
  explosion: assemblyExplosionProps,
  bolt: assemblyBoltProps,
  fastener: assemblyFastenerProps,
  cable: assemblyCableProps,
  cablebranch: assemblyCableBranchProps,
  cablewire: assemblyCableWireProps,
  device: assemblyDeviceProps,
  motor: assemblyMotorProps,
  part: assemblyPartProps,
  referencesurface: assemblyReferenceSurfaceProps,
  printedpart: assemblyPrintedPartProps,
  screen: assemblyScreenProps,
  sticker: assemblyStickerProps,
  subassembly: assemblySubassemblyProps,
  cadassembly: assemblyCadAssemblyProps,
} as const
