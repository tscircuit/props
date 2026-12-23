import { z } from "zod"
import type { ManufacturingFdmProfile } from "./plate"
import type { FdmSettings } from "./settings"

/** Exporter input to a slicer. All STL bytes use mm in the same plate frame,
 * including instance placement and rotation. A belt transform is engine-specific.
 */
export interface ResolvedFdmPlate {
  name: string
  profile: ManufacturingFdmProfile
  parts: Array<
    FdmSettings & {
      partRef: string
      /** Keep separate bodies for filament assignments. Omission uses the plate filament. */
      meshes: Array<{ stl: Uint8Array; filament?: string }>
      /** Non-printing volumes with their own local setting overrides. */
      modifiers: Array<FdmSettings & { regionRef: string; stl: Uint8Array }>
    }
  >
}

export interface SlicerResult {
  artifacts: Array<{
    kind: "project-3mf" | "sliced-3mf" | "gcode"
    bytes: Uint8Array
  }>
  estimate?: { seconds: number; grams: number }
  warnings: string[]
}

/** Installed by the host. Only an explicit export should invoke slice. */
export interface SlicerEngine {
  version: string
  capabilities: {
    belt: boolean
    modifierVolumes: boolean
    multiMaterial: boolean
  }
  slice: (
    plate: ResolvedFdmPlate,
    options?: { signal?: AbortSignal },
  ) => Promise<SlicerResult>
}

const engineShape = z.object({
  version: z.string().trim().min(1),
  capabilities: z.object({
    belt: z.boolean(),
    modifierVolumes: z.boolean(),
    multiMaterial: z.boolean(),
  }),
  slice: z.custom<SlicerEngine["slice"]>((fn) => typeof fn === "function"),
})

// Preserve class instances and their method receivers during config parsing.
export const slicerEngine = z.custom<SlicerEngine>(
  (value) => engineShape.safeParse(value).success,
  "Expected a versioned slicer with capabilities and a slice function",
)
