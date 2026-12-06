import { z } from "zod"
import {
  container,
  content,
  nonEmptyString,
  named,
  region,
  webUrl,
} from "./common"
import {
  datasheetImageProps,
  datasheetPinoutProps,
  datasheetPlotProps,
  datasheetSchematicProps,
} from "./figures"
import { datasheetTableProps } from "./table"

export * from "./figures"
export * from "./table"

export const datasheetDocumentProps = container.extend({
  part: nonEmptyString,
  title: nonEmptyString,
  subtitle: nonEmptyString.optional(),
  revision: nonEmptyString,
  date: z.string().date(),
  author: nonEmptyString.optional(),
  /** Brand supplied by the author. Omitting logo leaves the running header unbranded. */
  logo: z
    .object({
      src: nonEmptyString,
      alt: nonEmptyString,
      href: webUrl.optional(),
    })
    .optional(),
  source: z
    .object({ code: nonEmptyString, edition: nonEmptyString, url: webUrl })
    .optional(),
  paper: z.enum(["letter", "a4"]).default("letter"),
  theme: z
    .enum(["technical", "technical_classic", "tscircuit"])
    .default("technical"),
  sectionNumbering: z.enum(["decimal", "none"]).default("decimal"),
})

/** Author-facing validators for the lowercase datasheets namespace. Core supplies the JSX components. */
export const datasheetsProps = {
  document: datasheetDocumentProps,
  page: container.extend({
    paper: z.enum(["letter", "a4", "a4_landscape"]).optional(),
    runningTitle: nonEmptyString.optional(),
  }),
  region: container.extend(region.shape),
  section: container.extend({
    title: nonEmptyString,
    subtitle: nonEmptyString.optional(),
    level: z.number().int().min(1).max(5).optional(),
    start: z.enum(["flow", "page"]).default("flow"),
    layout: z.enum(["packaging", "outline"]).optional(),
    region: region.optional(),
  }),
  header: container.extend({
    title: nonEmptyString,
    region: region.optional(),
  }),
  group: container,
  columns: container,
  contents: named.extend({
    depth: z.number().int().positive().default(2),
    start: z.enum(["flow", "page"]).optional(),
  }),
  p: named.extend({
    children: content,
    tone: z.enum(["body", "note"]).default("body"),
  }),
  ref: z.object({ to: nonEmptyString, children: z.string().optional() }),
  code: named.extend({ children: z.string().min(1) }),
  list: named.extend({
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
  }),
  links: named.extend({
    items: z.array(z.tuple([nonEmptyString, webUrl])).min(1),
  }),
  equation: named.extend({
    /** LaTeX math source without delimiters, e.g. String.raw`\frac{V}{R}`. */
    latex: z
      .string()
      .refine(
        (source) => source.trim().length > 0,
        "Provide a LaTeX expression",
      ),
    /** Plain-language reading of the formula for assistive technology. */
    alt: nonEmptyString,
  }),
  table: datasheetTableProps,
  image: datasheetImageProps,
  schematic: datasheetSchematicProps,
  plot: datasheetPlotProps,
  pinout: datasheetPinoutProps,
} as const

/** JSX inputs before defaults are applied, indexed by tag, e.g. DatasheetsPropsInput["section"]. */
export type DatasheetsPropsInput = {
  [K in keyof typeof datasheetsProps]: z.input<(typeof datasheetsProps)[K]>
}
/** Canonical parsed props, including documented defaults. */
export type DatasheetsProps = {
  [K in keyof typeof datasheetsProps]: z.output<(typeof datasheetsProps)[K]>
}
export type DatasheetDocumentPropsInput = DatasheetsPropsInput["document"]
export type DatasheetDocumentProps = DatasheetsProps["document"]
