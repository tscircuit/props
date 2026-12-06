import type { ReactNode } from "react"
import { z } from "zod"

export const nonEmptyString = z.string().trim().min(1)
export const webUrl = z
  .string()
  .url()
  .regex(/^https?:\/\//i)
export const named = z.object({ name: nonEmptyString.optional() })
// Keep child elements intact for core to compile in their normal JSX context.
export const content = z.custom<Exclude<ReactNode, boolean | null | undefined>>(
  (value) => value != null && typeof value !== "boolean",
)
export const container = named.extend({ children: content.optional() })
const coordinate = z.number().finite().nonnegative()
const size = z.number().finite().positive()
/** PDF points from the page's top-left corner. X increases rightward and Y downward. */
export const region = z.object({
  /** Left edge. Omit to use the page's content margin. */
  minX: coordinate.optional(),
  /** Top edge. */
  minY: coordinate,
  width: size.optional(),
  height: size.optional(),
  framed: z.boolean().optional(),
})
export const frame = named.extend({
  alt: nonEmptyString,
  caption: nonEmptyString.optional(),
  size: z.enum(["compact", "regular", "wide"]).default("regular"),
  numbered: z.boolean().optional(),
  region: region.optional(),
})
