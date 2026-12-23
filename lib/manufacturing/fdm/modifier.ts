import { z } from "zod"
import { fdmSettings, identifier } from "./settings"

/** Override settings within a named region of the parent part.
 * The region inherits the part transform and contributes no material.
 */
export const manufacturingFdmModifierProps = fdmSettings
  .extend({
    regionRef: identifier,
  })
  .refine(
    ({ regionRef, ...settings }) =>
      Object.values(settings).some((value) => value !== undefined),
    "Provide at least one change to the print settings",
  )

export type ManufacturingFdmModifierProps = z.input<
  typeof manufacturingFdmModifierProps
>
export type ManufacturingFdmModifierPropsInput = ManufacturingFdmModifierProps
