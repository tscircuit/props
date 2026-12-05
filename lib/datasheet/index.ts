import { z } from "zod"
import { container, content, label, named, region, webUrl } from "./common"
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
  part: label,
  title: label,
  subtitle: label.optional(),
  revision: label,
  date: z.string().date(),
  author: label.optional(),
  /** Brand supplied by the author. Omitting logo leaves the running header unbranded. */
  logo: z
    .object({ src: label, alt: label, href: webUrl.optional() })
    .optional(),
  source: z.object({ code: label, edition: label, url: webUrl }).optional(),
  paper: z.enum(["letter", "a4"]).default("letter"),
  theme: z
    .enum(["technical", "technical-classic", "tscircuit"])
    .default("technical"),
  sectionNumbering: z.enum(["decimal", "none"]).default("decimal"),
})

/** Author-facing validators for the lowercase datasheets namespace. Core supplies the JSX components. */
export const datasheetsProps = {
  document: datasheetDocumentProps,
  page: container.extend({
    paper: z.enum(["letter", "a4", "a4_landscape"]).optional(),
    runningTitle: label.optional(),
  }),
  region: container.extend(region.shape),
  section: container.extend({
    title: label,
    subtitle: label.optional(),
    level: z.number().int().min(1).max(5).optional(),
    start: z.enum(["flow", "page"]).default("flow"),
    layout: z.enum(["packaging", "outline"]).optional(),
    region: region.optional(),
  }),
  header: container.extend({ title: label, region: region.optional() }),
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
  ref: z.object({ to: label, children: z.string().optional() }),
  code: named.extend({ children: z.string().min(1) }),
  list: named.extend({
    ordered: z.boolean().default(false),
    items: z
      .array(
        z.union([
          label,
          z.object({ text: label, items: z.array(label).min(1) }),
        ]),
      )
      .min(1),
  }),
  links: named.extend({ items: z.array(z.tuple([label, webUrl])).min(1) }),
  equation: named.extend({ tex: label, alt: label }),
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
