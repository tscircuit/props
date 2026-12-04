import { distance } from "circuit-json"
import { rotation } from "lib/common/rotation"
import { z } from "zod"
import { expectTypesMatch } from "lib/typecheck"
import { type Distance, schCoordinate } from "lib/common/distance"

export const schematicRectProps = z.object({
  schX: schCoordinate.optional(),
  schY: schCoordinate.optional(),
  width: distance,
  height: distance,
  rotation: rotation.default(0),
  strokeWidth: distance.optional(),
  color: z.string().optional(),
  isFilled: z.boolean().optional().default(false),
  fillColor: z.string().optional(),
  isDashed: z.boolean().optional().default(false),
})

export interface SchematicRectProps {
  schX?: Distance
  schY?: Distance
  width: Distance
  height: Distance
  rotation?: number | string
  strokeWidth?: Distance
  color?: string
  isFilled?: boolean
  fillColor?: string
  isDashed?: boolean
}

export type InferredSchematicRectProps = z.input<typeof schematicRectProps>

expectTypesMatch<SchematicRectProps, z.input<typeof schematicRectProps>>(true)
