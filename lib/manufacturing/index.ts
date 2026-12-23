import { manufacturingFdmProps } from "./fdm"
import { manufacturingLaserEngravingImageProps } from "./laserengraving/image"
import { manufacturingLaserEngravingTextProps } from "./laserengraving/text"

export * from "./fdm"
export * from "./laserengraving"
export {
  manufacturingBuiltInSurfaces,
  type ManufacturingBuiltInSurface,
  type ManufacturingSurfacePlacementProps,
  type ManufacturingSurfaceRef,
} from "./surface-placement"

export const manufacturingProps = {
  fdm: manufacturingFdmProps,
  laserengraving: {
    image: manufacturingLaserEngravingImageProps,
    text: manufacturingLaserEngravingTextProps,
  },
} as const
