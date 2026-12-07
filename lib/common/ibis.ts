import { asset } from "circuit-json"
import { url } from "lib/common/url"
import { z } from "zod"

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

/** Same location rules as circuit-json's simulation_ibis_model asset. */
const ibisAssetPath = z
  .string()
  .min(1)
  .regex(/^(?!\s|[a-z][a-z\d+.-]*:|[/\\])[^\\\u0000-\u001f\u007f]+$/i)

export const ibisModelAsset = asset.extend({
  project_relative_path: ibisAssetPath,
  url: z
    .string()
    .url()
    .regex(/^https?:\/\//i)
    .or(ibisAssetPath),
})

export function refineIbisModelSource(
  {
    ibisModelAsset,
    ibisModelUrl,
  }: { ibisModelAsset?: unknown; ibisModelUrl?: unknown },
  context: z.RefinementCtx,
) {
  if ((ibisModelAsset === undefined) === (ibisModelUrl === undefined)) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Provide exactly one of ibisModelUrl and ibisModelAsset",
    })
  }
}

const ibisModelLocation = ibisModelAsset.shape.url.refine((value) => {
  if (/^https?:\/\//i.test(value)) return true
  const path = value.startsWith("./") ? value.slice(2) : value
  return (
    path === path.trim() &&
    !/[:?#]/.test(path) &&
    path
      .split("/")
      .every((segment) => segment !== "" && segment !== "." && segment !== "..")
  )
}, "Expected an HTTP(S) URL or project-relative IBIS file path")

/** Hosted IBIS URL or project-relative file path. */
export const ibisModelUrl = url.pipe(ibisModelLocation)

/** Shared IBIS fields. Provide exactly one of ibisModelUrl and ibisModelAsset. */
export const ibisModelDefinitionBase = z.object({
  ibisModelAsset: ibisModelAsset.optional(),
  ibisModelUrl: ibisModelUrl.optional(),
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
export const ibisModelDefinition = ibisModelDefinitionBase.superRefine(
  refineIbisModelSource,
)
/** Vendor [Component] and [Pin] names are bound explicitly to this chip's ports. SI uses the typical corner and always simulates package parasitics. */
export type IbisModelDefinition = z.input<typeof ibisModelDefinition>
