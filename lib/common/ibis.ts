import { url } from "lib/common/url"
import { z } from "zod"

export { url as ibisModelUrl }

/** Reference values are labels on the same chip, never inferred supply rails. */
export const ibisPinReferences = z.object({
  pullup: z.string().optional(),
  pulldown: z.string().optional(),
  powerClamp: z.string().optional(),
  groundClamp: z.string().optional(),
  external: z.string().optional(),
})
export type IbisPinReferences = z.input<typeof ibisPinReferences>

export const ibisModelDefinition = z.object({
  /** Hosted IBIS URL, project-relative path, or static-file import. */
  ibisModelUrl: url,
  ibisComponentName: z.string(),
  ibisPinNameToPortLabel: z
    .record(z.string(), z.string())
    .refine((pins) => Object.keys(pins).length > 0),
  ibisPinNameToModelName: z.record(z.string(), z.string()).optional(),
  ibisPinNameToReferencePortLabels: z
    .record(z.string(), ibisPinReferences)
    .optional(),
})
/** Vendor [Component] and [Pin] names are bound explicitly to this chip's ports. SI uses the typical corner and always simulates package parasitics. */
export type IbisModelDefinition = z.input<typeof ibisModelDefinition>
