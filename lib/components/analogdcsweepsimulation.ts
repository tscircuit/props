import { current, voltage } from "circuit-json"
import { expectTypesMatch } from "lib/typecheck"
import { z } from "zod"
import {
  analogAnalysisSimulationBaseProps,
  type AnalogAnalysisSimulationBaseProps,
} from "./analogsimulation"

export interface AnalogDcSweepSimulationProps
  extends AnalogAnalysisSimulationBaseProps {
  /** Selector for the independent voltage or current source being swept. */
  sweepSource: string
  /** First source level. Raw numbers use volts or amperes according to the source. */
  sweepStart: number | string
  /** Last source level. Raw numbers use volts or amperes according to the source. */
  sweepStop: number | string
  /** Nonzero increment directed from sweepStart toward sweepStop. */
  sweepStep: number | string
}

const dcSweepQuantity = z
  .union([z.number(), z.string()])
  .transform((rawQuantity, context): number => {
    if (typeof rawQuantity === "string") {
      const unitMatch = rawQuantity
        .trim()
        .match(
          /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?\s*(?:[pnumkKMGT\u00b5\u03bc])?([a-zA-Z]+)?$/,
        )
      const suffix = unitMatch?.[1]?.toUpperCase()
      if (
        !unitMatch ||
        (suffix !== undefined && suffix !== "V" && suffix !== "A")
      ) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Expected a finite voltage or current quantity",
        })
        return z.NEVER
      }
    }
    const parsed = z.union([voltage, current]).safeParse(rawQuantity)
    if (!parsed.success || !Number.isFinite(parsed.data)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Expected a finite voltage or current quantity",
      })
      return z.NEVER
    }
    return parsed.data
  })

export const analogDcSweepSimulationProps = z
  .object({
    ...analogAnalysisSimulationBaseProps,
    sweepSource: z.string().min(1),
    sweepStart: dcSweepQuantity,
    sweepStop: dcSweepQuantity,
    sweepStep: dcSweepQuantity.refine(
      (sweepStep) => sweepStep !== 0,
      "sweepStep must be nonzero",
    ),
  })
  .superRefine((simulation, context) => {
    if (
      Math.sign(simulation.sweepStop - simulation.sweepStart) !==
      Math.sign(simulation.sweepStep)
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["sweepStep"],
        message: "sweepStep must move from sweepStart toward sweepStop",
      })
    }
  })

expectTypesMatch<
  AnalogDcSweepSimulationProps,
  z.input<typeof analogDcSweepSimulationProps>
>(true)
