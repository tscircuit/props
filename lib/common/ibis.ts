import { asset } from "circuit-json"
import { z } from "zod"

/** Same location rules as circuit-json's simulation_ibis_model asset. */
const ibisAssetPath = z
  .string()
  .min(1)
  .regex(/^(?!\s|[a-z][a-z\d+.-]*:|[/\\])[^\\\u0000-\u001f\u007f]+$/i)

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

export const ibisModelAsset = asset.extend({
  project_relative_path: ibisAssetPath,
  url: z
    .string()
    .url()
    .regex(/^https?:\/\//i)
    .or(ibisAssetPath),
})

const ibisModelDefinitionShape = {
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
}

export const ibisModelDefinition = z.union([
  z.object({
    ...ibisModelDefinitionShape,
    ibisModelAsset,
    ibisModelUrl: z.never().optional(),
  }),
  z.object({
    ...ibisModelDefinitionShape,
    ibisModelUrl,
    ibisModelAsset: z.never().optional(),
  }),
])
/** Vendor [Component] and [Pin] names are bound explicitly to this chip's ports. SI uses the typical corner and always simulates package parasitics. */
export type IbisModelDefinition = z.input<typeof ibisModelDefinition>
