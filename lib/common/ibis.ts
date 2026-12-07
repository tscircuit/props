import { asset } from "circuit-json"
import { url } from "lib/common/url"
import { z } from "zod"

const ibisProjectPath = z.string().refine((value) => {
  let path = value
  if (path.startsWith("./")) path = path.slice(2)
  if (path !== path.trim()) return false

  for (const character of path) {
    // ASCII control characters are codes 0–31 and 127.
    const code = character.charCodeAt(0)
    if (code < 32 || code === 127 || "\\:?#".includes(character)) return false
  }

  return path
    .split("/")
    .every((segment) => segment !== "" && segment !== "." && segment !== "..")
}, "Expected a project-relative IBIS file path")

const ibisHttpUrl = z
  .string()
  .url()
  .refine((value) => {
    const lowerCase = value.toLowerCase()
    return lowerCase.startsWith("https://") || lowerCase.startsWith("http://")
  }, "Expected an HTTP(S) URL")

/** Hosted IBIS URL or project-relative file path. */
export const ibisModelUrl = url.pipe(ibisHttpUrl.or(ibisProjectPath))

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

export const ibisModelDefinition = z
  .object({
    /** Legacy explicit asset. Can be used in place of ibisModelUrl. */
    ibisModelAsset: ibisModelAsset.optional(),
    /** Hosted IBIS URL or project-relative file path. */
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
  .superRefine(refineIbisModelSource)
/** Vendor [Component] and [Pin] names are bound explicitly to this chip's ports. SI uses the typical corner and always simulates package parasitics. */
export type IbisModelDefinition = z.input<typeof ibisModelDefinition>
