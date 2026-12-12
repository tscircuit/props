import { expectTypesMatch } from "lib/typecheck"
import { distance, type Distance } from "../common/distance"
import { z } from "zod"
import {
  type SystemBlockPcbReferenceProps,
  refineSystemBlockPcbReference,
  systemBlockPcbReferenceShape,
} from "../systemblock/pcb-reference"

const coordinate = distance.refine(Number.isFinite, "Coordinate must be finite")
const dimension = distance.refine(
  (v) => Number.isFinite(v) && v > 0,
  "Dimension must be positive and finite",
)

/** A functional block, optionally associated with one or more PCB components. */
export interface SystemBlockComponentProps
  extends SystemBlockPcbReferenceProps {
  /** Pin the center on this axis, relative to the containing page or group center (+X right, +Y up). Numbers are mm. */
  x?: Distance
  y?: Distance
  /** Optional exact diagram dimensions. Numbers are mm. Omitted dimensions are sized from content. */
  width?: Distance
  height?: Distance
  /** Optional box fill (#RGB or #RRGGBB). */
  fill?: string
  /** Stable block identity, unique across its page; trimmed and nonempty. */
  name: string
  /** Human-facing title; consumers fall back to name when omitted. */
  displayName?: string
  /** Plain-text explanation of what the block does. */
  description?: string
}

export const systemBlockComponentProps = z
  .object({
    ...systemBlockPcbReferenceShape,
    x: coordinate.optional(),
    y: coordinate.optional(),
    width: dimension.optional(),
    height: dimension.optional(),
    fill: z
      .string()
      .trim()
      .regex(/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i)
      .optional(),
    name: z.string().trim().min(1),
    displayName: z.string().trim().min(1).optional(),
    description: z.string().optional(),
  })
  .superRefine(refineSystemBlockPcbReference)

export type SystemBlockComponentPropsInput = z.input<
  typeof systemBlockComponentProps
>

expectTypesMatch<SystemBlockComponentProps, SystemBlockComponentPropsInput>(
  true,
)
