import { z } from "zod"
import { content, named, nonEmptyString, webUrl } from "./common"

export const datasheetParagraphProps = named.extend({
  children: content,
  tone: z.enum(["body", "note"]).default("body"),
})

export const datasheetReferenceProps = z.object({
  to: nonEmptyString,
  children: z.string().optional(),
})

export const datasheetCodeProps = named.extend({ children: z.string().min(1) })

export const datasheetListProps = named.extend({
  ordered: z.boolean().default(false),
  items: z
    .array(
      z.union([
        nonEmptyString,
        z.object({
          text: nonEmptyString,
          items: z.array(nonEmptyString).min(1),
        }),
      ]),
    )
    .min(1),
})

export const datasheetLinksProps = named.extend({
  items: z.array(z.tuple([nonEmptyString, webUrl])).min(1),
})

export const datasheetEquationProps = named.extend({
  /** LaTeX math source without delimiters, e.g. String.raw`\frac{V}{R}`. */
  latex: z
    .string()
    .refine((source) => source.trim().length > 0, "Provide a LaTeX expression"),
  /** Plain-language reading of the formula for assistive technology. */
  alt: nonEmptyString,
})
