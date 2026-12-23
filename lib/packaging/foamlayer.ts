import type { Distance } from "lib/common/distance"
import { expectTypesMatch } from "lib/typecheck"
import { z } from "zod"
import { extent, identity } from "./common"

/** One physical piece, stacked bottom to top in declaration order. */
export interface PackagingFoamLayerProps {
  /** Stable name for selectors such as ".mailer > .foam > .lower". */
  name: string
  /** Layer thickness along the closed carton's Z axis, in mm or a distance string. */
  thickness: Distance
  /** Pocket opening in the packed pose. Opposing openings share one layout.
   * Use "none" for an uncut pad. The print orientation is independent.
   */
  pocketFace: "top" | "bottom" | "none"
}

export const packagingFoamLayerProps = z
  .object({
    name: identity,
    thickness: extent,
    pocketFace: z.enum(["top", "bottom", "none"]),
  })
  .strict()

export type PackagingFoamLayerPropsInput = z.input<
  typeof packagingFoamLayerProps
>
expectTypesMatch<PackagingFoamLayerProps, PackagingFoamLayerPropsInput>(true)
