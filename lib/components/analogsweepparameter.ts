import {
  capacitance,
  current,
  inductance,
  resistance,
  voltage,
} from "circuit-json"
import { expectTypesMatch } from "lib/typecheck"
import { createFiniteQuantitySchema } from "lib/utility-types/finite-quantity"
import { z } from "zod"

interface AnalogSweepCoordinatesProps {
  /** Stable identity for this sweep parameter. */
  name?: string
  /** Explicit parameter coordinates. Cannot be combined with start/stop/step. */
  values?: Array<number | string>
  /** First generated parameter coordinate. Requires stop and step. */
  start?: number | string
  /** Last generated parameter coordinate. Requires start and step. */
  stop?: number | string
  /** Nonzero parameter increment directed from start toward stop. */
  step?: number | string
}

export interface AnalogResistanceSweepParameterProps
  extends AnalogSweepCoordinatesProps {
  parameterType: "resistance"
  /** Selector for the resistor whose simulation-only resistance is swept. */
  resistorRef: string
}

export interface AnalogCapacitanceSweepParameterProps
  extends AnalogSweepCoordinatesProps {
  parameterType: "capacitance"
  /** Selector for the capacitor whose simulation-only capacitance is swept. */
  capacitorRef: string
}

export interface AnalogInductanceSweepParameterProps
  extends AnalogSweepCoordinatesProps {
  parameterType: "inductance"
  /** Selector for the inductor whose simulation-only inductance is swept. */
  inductorRef: string
}

export interface AnalogVoltageSweepParameterProps
  extends AnalogSweepCoordinatesProps {
  parameterType: "voltage"
  /** Net whose simulation-only voltage is swept. */
  net: string
}

export interface AnalogCurrentSweepParameterProps
  extends AnalogSweepCoordinatesProps {
  parameterType: "current"
  /** Selector for the current source whose simulation-only current is swept. */
  currentSourceRef: string
}

const resistanceSweepQuantity = createFiniteQuantitySchema({
  parser: resistance,
  unitSuffixPattern: "(?:[Oo][Hh][Mm][Ss]?|\\u03a9|\\u2126)",
  errorMessage: "Expected a finite resistance quantity",
})
const capacitanceSweepQuantity = createFiniteQuantitySchema({
  parser: capacitance,
  unitSuffixPattern: "[Ff]",
  errorMessage: "Expected a finite capacitance quantity",
})
const inductanceSweepQuantity = createFiniteQuantitySchema({
  parser: inductance,
  unitSuffixPattern: "[Hh]",
  errorMessage: "Expected a finite inductance quantity",
})
const voltageSweepQuantity = createFiniteQuantitySchema({
  parser: voltage,
  unitSuffixPattern: "[Vv]",
  errorMessage: "Expected a finite voltage quantity",
})
const currentSweepQuantity = createFiniteQuantitySchema({
  parser: current,
  unitSuffixPattern: "[Aa]",
  errorMessage: "Expected a finite current quantity",
})

const createAnalogSweepCoordinateProps = (
  sweepQuantity: z.ZodType<number, z.ZodTypeDef, number | string>,
) => ({
  name: z.string().optional(),
  values: z.array(sweepQuantity).min(1).optional(),
  start: sweepQuantity.optional(),
  stop: sweepQuantity.optional(),
  step: sweepQuantity.optional(),
})

export const analogResistanceSweepParameterProps = z
  .object({
    ...createAnalogSweepCoordinateProps(resistanceSweepQuantity),
    parameterType: z.literal("resistance"),
    resistorRef: z.string().trim().min(1),
  })
  .strict()

export const analogCapacitanceSweepParameterProps = z
  .object({
    ...createAnalogSweepCoordinateProps(capacitanceSweepQuantity),
    parameterType: z.literal("capacitance"),
    capacitorRef: z.string().trim().min(1),
  })
  .strict()

export const analogInductanceSweepParameterProps = z
  .object({
    ...createAnalogSweepCoordinateProps(inductanceSweepQuantity),
    parameterType: z.literal("inductance"),
    inductorRef: z.string().trim().min(1),
  })
  .strict()

export const analogVoltageSweepParameterProps = z
  .object({
    ...createAnalogSweepCoordinateProps(voltageSweepQuantity),
    parameterType: z.literal("voltage"),
    net: z.string().trim().min(1),
  })
  .strict()

export const analogCurrentSweepParameterProps = z
  .object({
    ...createAnalogSweepCoordinateProps(currentSweepQuantity),
    parameterType: z.literal("current"),
    currentSourceRef: z.string().trim().min(1),
  })
  .strict()

interface ParsedAnalogSweepCoordinates {
  values?: number[]
  start?: number
  stop?: number
  step?: number
}

const validateAnalogSweepCoordinates = (
  sweepCoordinates: ParsedAnalogSweepCoordinates,
  context: z.RefinementCtx,
) => {
  const hasExplicitSweepCoordinates = sweepCoordinates.values !== undefined
  const rangeCoordinateCount = [
    sweepCoordinates.start,
    sweepCoordinates.stop,
    sweepCoordinates.step,
  ].filter((rangeCoordinate) => rangeCoordinate !== undefined).length
  const hasRangeCoordinates = rangeCoordinateCount > 0

  if (hasExplicitSweepCoordinates === hasRangeCoordinates) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Provide either values or start/stop/step",
    })
    return
  }

  if (rangeCoordinateCount !== 0 && rangeCoordinateCount !== 3) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      message: "start, stop, and step must be provided together",
    })
    return
  }

  if (sweepCoordinates.step === 0) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["step"],
      message: "step must be nonzero",
    })
  }

  if (
    sweepCoordinates.start !== undefined &&
    sweepCoordinates.stop !== undefined &&
    sweepCoordinates.step !== undefined &&
    Math.sign(sweepCoordinates.stop - sweepCoordinates.start) !==
      Math.sign(sweepCoordinates.step)
  ) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["step"],
      message: "step must move from start toward stop",
    })
  }
}

export type AnalogSweepParameterProps =
  | AnalogResistanceSweepParameterProps
  | AnalogCapacitanceSweepParameterProps
  | AnalogInductanceSweepParameterProps
  | AnalogVoltageSweepParameterProps
  | AnalogCurrentSweepParameterProps

export const analogSweepParameterProps = z
  .discriminatedUnion("parameterType", [
    analogResistanceSweepParameterProps,
    analogCapacitanceSweepParameterProps,
    analogInductanceSweepParameterProps,
    analogVoltageSweepParameterProps,
    analogCurrentSweepParameterProps,
  ])
  .superRefine(validateAnalogSweepCoordinates)

expectTypesMatch<
  AnalogResistanceSweepParameterProps,
  z.input<typeof analogResistanceSweepParameterProps>
>(true)
expectTypesMatch<
  AnalogCapacitanceSweepParameterProps,
  z.input<typeof analogCapacitanceSweepParameterProps>
>(true)
expectTypesMatch<
  AnalogInductanceSweepParameterProps,
  z.input<typeof analogInductanceSweepParameterProps>
>(true)
expectTypesMatch<
  AnalogVoltageSweepParameterProps,
  z.input<typeof analogVoltageSweepParameterProps>
>(true)
expectTypesMatch<
  AnalogCurrentSweepParameterProps,
  z.input<typeof analogCurrentSweepParameterProps>
>(true)
expectTypesMatch<
  AnalogSweepParameterProps,
  z.input<typeof analogSweepParameterProps>
>(true)
