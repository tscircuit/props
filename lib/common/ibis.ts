import { z } from "zod"
import { expectTypesMatch } from "lib/typecheck"

/** Project-relative IBIS file path, optionally prefixed with "./". */
export const ibisModelUrl = z.string().refine((url) => {
  const path = url.startsWith("./") ? url.slice(2) : url

  // Reject backslashes, URL punctuation, and ASCII control characters.
  const hasInvalidCharacters = /[\\:?#\u0000-\u001f\u007f]/.test(path)
  const hasInvalidSegment = path
    .split("/")
    .some((segment) => segment === "" || segment === "." || segment === "..")

  return path === path.trim() && !hasInvalidCharacters && !hasInvalidSegment
}, "Expected a project-relative IBIS file path")

/** Reference values are labels on the same chip, never inferred supply rails. */
export const ibisPinReferences = z
  .object({
    pullup: z.string().min(1).optional(),
    pulldown: z.string().min(1).optional(),
    powerClamp: z.string().min(1).optional(),
    groundClamp: z.string().min(1).optional(),
    external: z.string().min(1).optional(),
  })
  .strict()
export type IbisPinReferences = z.input<typeof ibisPinReferences>

export const ibisModelDefinition = z.object({
  ibisModelUrl,
  ibisComponentName: z.string().min(1),
  ibisPinNameToPortLabel: z
    .record(z.string().min(1), z.string().min(1))
    .refine((pins) => Object.keys(pins).length > 0),
  ibisPinNameToModelName: z
    .record(z.string().min(1), z.string().min(1))
    .optional(),
  ibisPinNameToReferencePortLabels: z
    .record(z.string().min(1), ibisPinReferences)
    .optional(),
})
/** Binds a vendor IBIS model to the physical ports of a chip. */
export interface IbisModelDefinition {
  /** Local .ibs file path relative to the project root. */
  ibisModelUrl: string
  /** Vendor [Component] name. */
  ibisComponentName: string
  /** Maps vendor pin numbers to chip port labels. */
  ibisPinNameToPortLabel: Record<string, string>
  /** Selects a [Model] for each pin that offers multiple choices. */
  ibisPinNameToModelName?: Record<string, string>
  /** Maps a pin's model references to port labels on the chip. */
  ibisPinNameToReferencePortLabels?: Record<string, IbisPinReferences>
}
expectTypesMatch<IbisModelDefinition, z.input<typeof ibisModelDefinition>>(true)
