import { isValidElement, type ReactElement, type ReactNode } from "react"
import { z } from "zod"

export type ElementChildren = ReactElement | readonly ReactNode[]

/** A JSX subtree with at least one element. Core checks child kinds after rendering. */
export const elementChildren = z.custom<ElementChildren>((value) => {
  // Preserve fragments, mapped children and conditional siblings verbatim.
  let hasElement = false
  function visit(child: unknown): boolean {
    if (Array.isArray(child)) return child.every(visit)
    if (child == null || typeof child === "boolean") return true
    if (!isValidElement(child)) return false
    hasElement = true
    return true
  }
  return visit(value) && hasElement
}, "Expected one or more child elements")
