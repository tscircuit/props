import type { Distance } from "lib/common/distance"
import {
  elementChildren,
  type ElementChildren,
} from "lib/common/elementChildren"
import { expectTypesMatch } from "lib/typecheck"
import { z } from "zod"
import { clearance, extent, identity } from "./common"

/** One standalone carton. Its items and insert share a local frame, independent of any device. */
export interface PackagingBoxProps {
  name: string
  /** Inside X dimension, in mm or a distance string. */
  innerWidth: Distance
  /** Inside Y dimension. */
  innerHeight: Distance
  /** Inside Z dimension along which foam layers stack. */
  innerDepth: Distance
  /** Gap at each of the four side walls. Defaults to 0 mm. */
  sideClearance?: Distance
  /** Total allowance for closure along Z. Defaults to 0 mm. */
  lidClearance?: Distance
  children: ElementChildren
}

export const packagingBoxProps = z
  .object({
    name: identity,
    innerWidth: extent,
    innerHeight: extent,
    innerDepth: extent,
    sideClearance: clearance.default(0),
    lidClearance: clearance.default(0),
    children: elementChildren,
  })
  .strict()
  .superRefine((box, ctx) => {
    if (2 * box.sideClearance >= Math.min(box.innerWidth, box.innerHeight)) {
      ctx.addIssue({
        code: "custom",
        path: ["sideClearance"],
        message: "Leave positive width and height inside the side walls",
      })
    }
    if (box.lidClearance >= box.innerDepth) {
      ctx.addIssue({
        code: "custom",
        path: ["lidClearance"],
        message: "Leave positive depth below the lid",
      })
    }
  })

export type PackagingBoxPropsInput = z.input<typeof packagingBoxProps>
expectTypesMatch<PackagingBoxProps, PackagingBoxPropsInput>(true)
