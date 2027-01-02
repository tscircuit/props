import {
  current,
  layer_ref,
  resistance,
  type LayerRefInput,
} from "circuit-json"
import { expectTypesMatch } from "lib/typecheck"
import { z } from "zod"

/** A signal driver/load pair and its explicit ground return terminals.
 * Selectors resolve inside the containing board/subcircuit. The initial core
 * implementation accepts physical PCB ports/pads, not standalone via contacts.
 * This definition neither connects the selected pins nor runs a simulation.
 */
export interface PcbReturnCurrentExcitationProps {
  /** Readable excitation name for diagnostics; not stored on its Circuit JSON record. */
  name?: string
  /** Signal driver port selector, e.g. ".U1 > .OUT". */
  source: string
  /** Signal receiving port selector, e.g. ".U2 > .IN". */
  load: string
  /** Ground net selector, e.g. "net.GND"; its copper and connections must already exist. */
  ground: string
  /** Positive in-phase peak signal current. Numbers are amperes, not RMS; strings use ampere units. */
  current: number | string
  /** Load-side GND port where positive return current enters the return conductor. */
  returnSource: string
  /** Driver-side GND port where positive return current leaves the return conductor. */
  returnSink: string
  /** Positive real source-port resistance. Numbers are ohms. */
  sourceResistance: number | string
  /** Positive real load-port resistance. Numbers are ohms. */
  loadResistance: number | string
  /** Optional trace selector to disambiguate multiple routes between the signal ports. */
  trace?: string
  /** Contact layer for a load-side PCB port spanning multiple copper layers. */
  returnSourceLayer?: LayerRefInput
  /** Contact layer for a driver-side PCB port spanning multiple copper layers. */
  returnSinkLayer?: LayerRefInput
}

const positiveQuantity = (
  unitPattern: string,
  parser: typeof current | typeof resistance,
  message: string,
) => {
  const pattern = new RegExp(
    `^([+]?(?:[0-9]+(?:[.][0-9]*)?|[.][0-9]+)(?:[eE][+-]?[0-9]+)?)(?:\\s*(${unitPattern}))?$`,
  )
  return z.union([z.number(), z.string()]).transform((value, ctx): number => {
    if (typeof value === "number") {
      if (Number.isFinite(value) && value > 0) return value
      ctx.addIssue({ code: z.ZodIssueCode.custom, message })
      return z.NEVER
    }
    const match = pattern.exec(value.trim())
    if (!match) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message })
      return z.NEVER
    }
    const [, rawNumber, unit] = match
    const numericValue = Number(rawNumber)
    if (!Number.isFinite(numericValue) || numericValue <= 0) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message })
      return z.NEVER
    }
    if (!unit) return numericValue
    const parsed = parser.safeParse(`${rawNumber}${unit}`)
    if (parsed.success && Number.isFinite(parsed.data) && parsed.data > 0) {
      return parsed.data
    }
    ctx.addIssue({ code: z.ZodIssueCode.custom, message })
    return z.NEVER
  })
}

const positiveCurrent = positiveQuantity(
  "[fpnumµμkMG]?A",
  current,
  'Expected a finite positive current in amperes (e.g. 0.005 or "5mA")',
)
const positiveResistance = positiveQuantity(
  "(?:[fpnumµμkMG]?(?:ohm|Ω)|[kMG])",
  resistance,
  'Expected a finite positive resistance in ohms (e.g. 50, "25ohm", or "1kΩ")',
)

const selector = z.string().trim().min(1)
export const pcbReturnCurrentExcitationProps = z.object({
  name: z.string().trim().optional(),
  source: selector,
  load: selector,
  ground: selector,
  current: positiveCurrent,
  returnSource: selector,
  returnSink: selector,
  sourceResistance: positiveResistance,
  loadResistance: positiveResistance,
  trace: selector.optional(),
  returnSourceLayer: layer_ref.optional(),
  returnSinkLayer: layer_ref.optional(),
})

expectTypesMatch<
  PcbReturnCurrentExcitationProps,
  z.input<typeof pcbReturnCurrentExcitationProps>
>(true)
