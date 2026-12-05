import { distance } from "circuit-json"
import type { Distance } from "lib/common/distance"
import { expectTypesMatch } from "lib/typecheck"
import { z } from "zod"

/** One leg of a branched assembly.cable: the wires that run from the cable's
 * from connector to this leg's own connector. A branched cable has two or
 * more, and no `to` of its own. */
export interface AssemblyCableBranchProps {
  /** Optional identity for the leg. */
  name?: string
  /** Connector selector or named assembly reference this leg plugs into. */
  to: string
  /** Designator of this leg's connector on harness drawings and wiring tables, e.g. "P2". */
  toConnectorName?: string
  /** Explicit cableprinter connector for this leg, e.g. "jst_ph_pins3". Omit to infer it from the endpoint. */
  connectorModel?: string
  /** Manufactured length from the cable's from connector wire exit to this leg's connector wire exit, trunk included, e.g. "100mm". */
  length?: Distance
  /** Symmetric plus/minus tolerance on length. Requires length. */
  lengthTolerance?: Distance
  /** assembly.cablewire children. Their toPin counts on this leg's connector. */
  children?: any
}

export const assemblyCableBranchProps = z
  .object({
    name: z.string().trim().min(1).optional(),
    to: z.string().trim().min(1),
    toConnectorName: z.string().trim().min(1).optional(),
    connectorModel: z.string().trim().min(1).optional(),
    length: distance.pipe(z.number().finite().positive()).optional(),
    lengthTolerance: distance
      .pipe(z.number().finite().nonnegative())
      .optional(),
    children: z.any().optional(),
  })
  .superRefine((branch, context) => {
    if (branch.lengthTolerance !== undefined && branch.length === undefined)
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["lengthTolerance"],
        message: "lengthTolerance requires length",
      })
  })

export type AssemblyCableBranchPropsInput = z.input<
  typeof assemblyCableBranchProps
>

expectTypesMatch<AssemblyCableBranchProps, AssemblyCableBranchPropsInput>(true)
