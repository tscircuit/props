import type { ReactNode } from "react"
import { z } from "zod"

export const label = z.string().trim().min(1)
export const webUrl = z
  .string()
  .url()
  .regex(/^https?:\/\//i)
export const named = z.object({ name: label.optional() })
// Keep child elements intact for core to compile in their normal JSX context.
export const content = z.custom<Exclude<ReactNode, boolean | null | undefined>>(
  (value) => value != null && typeof value !== "boolean",
)
export const container = named.extend({ children: content.optional() })
const coordinate = z.number().finite().nonnegative()
const size = z.number().finite().positive()
/** PDF points from the top left of a physical page. Omitted dimensions fit the content. */
export const region = z.object({
  x: coordinate.optional(),
  y: coordinate,
  width: size.optional(),
  height: size.optional(),
  framed: z.boolean().optional(),
})
export const frame = named.extend({
  alt: label,
  caption: label.optional(),
  size: z.enum(["compact", "regular", "wide"]).default("regular"),
  numbered: z.boolean().optional(),
  region: region.optional(),
})
