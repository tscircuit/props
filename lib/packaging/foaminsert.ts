import { elementChildren } from "lib/common/elementChildren"
import { rotation } from "lib/common/rotation"
import { z } from "zod"
import { identity, modelUrl, position, quantity, size } from "./common"

// Map keys become selector targets. Keep them unchanged and reject blank keys.
const key = z
  .string()
  .min(1)
  .refine((name) => name === name.trim(), "Remove whitespace around the name")
const region = z
  .object({
    modelUrl,
    /** Mark a region that the print plan must configure, e.g. a thin ribbed floor. */
    required: z.boolean().optional(),
  })
  .strict()

const part = z
  .object({
    modelUrl,
    /** Part-local to packed pose. Rotate about the model origin, then translate. */
    packedRotation: z
      .object({ x: rotation, y: rotation, z: rotation })
      .partial()
      .strict()
      .optional(),
    packedPosition: position.optional(),
    /** Settings volumes in the same coordinates as modelUrl, keyed by local name. */
    regions: z.record(key, region).optional(),
  })
  .strict()

/** An authored set of solids for an exact set of products and closed insert size. */
export const packagingFoamInsertDesign = z
  .object({
    id: identity,
    insertSize: size,
    contents: z
      .array(z.object({ productId: identity, quantity }).strict())
      .min(1),
    parts: z
      .record(key, part)
      .refine(
        (parts) => Object.keys(parts).length > 0,
        "Provide at least one named part",
      ),
  })
  .strict()

/** Use generated foam layers or a fixed design. Core resolves the box's items
 * and checks the stack or design against its usable dimensions.
 */
export const packagingFoamInsertProps = z.union([
  z
    .object({
      name: identity,
      children: elementChildren,
      design: z.never().optional(),
    })
    .strict(),
  z
    .object({
      name: identity,
      children: z.never().optional(),
      design: packagingFoamInsertDesign,
    })
    .strict(),
])

export type PackagingFoamInsertDesign = z.input<
  typeof packagingFoamInsertDesign
>
export type PackagingFoamInsertProps = z.input<typeof packagingFoamInsertProps>
export type PackagingFoamInsertPropsInput = PackagingFoamInsertProps
