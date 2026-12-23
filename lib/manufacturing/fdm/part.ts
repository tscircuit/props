import { elementChildren } from "lib/common/elementChildren"
import { rotation } from "lib/common/rotation"
import { z } from "zod"
import { fdmSettings, identifier } from "./settings"

/** One instance of a printable solid, independent of its packed or mounted pose. */
export const manufacturingFdmPartProps = fdmSettings.extend({
  partRef: identifier,
  /** Rotation about plate Z, parsed in counterclockwise degrees. */
  plateRotation: rotation.optional(),
  /** Optional settings volumes attached to this instance. */
  children: elementChildren.optional(),
})

export type ManufacturingFdmPartProps = z.input<
  typeof manufacturingFdmPartProps
>
export type ManufacturingFdmPartPropsInput = ManufacturingFdmPartProps
