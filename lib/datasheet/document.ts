import { z } from "zod"
import { container, named, nonEmptyString, region, webUrl } from "./common"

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
  paperSize: z.enum(["letter", "a4"]).default("letter"),
  sectionNumbering: z.enum(["decimal", "none"]).default("decimal"),
})

export const datasheetPageProps = container.extend({
  paperSize: z.enum(["letter", "a4", "a4_landscape"]).optional(),
  runningTitle: nonEmptyString.optional(),
})

export const datasheetRegionProps = container.extend(region.shape)

export const datasheetSectionProps = container.extend({
  title: nonEmptyString,
  subtitle: nonEmptyString.optional(),
  level: z.number().int().min(1).max(5).optional(),
  start: z.enum(["flow", "page"]).default("flow"),
  layout: z.enum(["packaging", "outline"]).optional(),
  region: region.optional(),
})

export const datasheetHeaderProps = container.extend({
  title: nonEmptyString,
  region: region.optional(),
})

export const datasheetGroupProps = container

export const datasheetColumnsProps = container

export const datasheetContentsProps = named.extend({
  depth: z.number().int().positive().default(2),
  start: z.enum(["flow", "page"]).optional(),
})
