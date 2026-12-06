import { expectTypesMatch } from "lib/typecheck"
import type { ReactNode } from "react"
import { z } from "zod"

/**
 * Props for a semantic container that groups the functional components inside
 * a physical chip package.
 */
export interface InternalCircuitProps {
  children?: ReactNode
  /** When the chip shows this circuit, draw a package box or just its pins. */
  schPackageOutlineStyle?: "box" | "pins_only"
}

export const internalCircuitProps = z.object({
  children: z.custom<ReactNode>().optional(),
  schPackageOutlineStyle: z.enum(["box", "pins_only"]).optional(),
})

expectTypesMatch<InternalCircuitProps, z.input<typeof internalCircuitProps>>(
  true,
)
