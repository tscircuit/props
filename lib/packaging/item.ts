import { z } from "zod"
import { clearance, identity, modelUrl, quantity, size } from "./common"

const absent = z.never().optional()
const item = z
  .object({
    name: identity,
    /** Optional product identity for matching a fixed design. Does not supply geometry. */
    productId: identity.optional(),
    /** Physical copies in the box, default 1. Several copies can share a bay. */
    quantity: quantity.default(1),
    size: absent,
    partRef: absent,
    pocketSize: absent,
    clearanceModelUrl: absent,
    clearance: absent,
  })
  .strict()

/** Supply exactly one shape. A measured size or assembled part needs an explicit
 * per-side clearance (0 is valid). A pocket or clearance mesh already includes it.
 */
export const packagingItemProps = z.union([
  item.extend({ size, clearance }),
  item.extend({ partRef: identity, clearance }),
  item.extend({ pocketSize: size }),
  item.extend({ clearanceModelUrl: modelUrl }),
])

export type PackagingItemProps = z.input<typeof packagingItemProps>
export type PackagingItemPropsInput = PackagingItemProps
