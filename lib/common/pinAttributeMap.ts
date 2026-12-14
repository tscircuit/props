import { z } from "zod"
import {
  source_pin_attributes,
  firmware_control_mode,
  type FirmwareControlMode,
} from "circuit-json"
import { expectTypesMatch } from "../typecheck"

export const pinCapability = z.enum([
  "i2c_sda",
  "i2c_scl",
  "spi_cs",
  "spi_sck",
  "spi_mosi",
  "spi_miso",
  "uart_tx",
  "uart_rx",
])

export type PinCapability = z.input<typeof pinCapability>

export interface PinAttributeMap {
  /** Whether the pin accepts a signal. */
  isInput?: boolean
  /** Whether the pin drives a signal. */
  isOutput?: boolean
  /** Whether the pin can both accept and drive signals. */
  isBidirectional?: boolean
  /** Whether the pin is a passive component terminal. */
  isPassive?: boolean
  /** Whether the pin supports a high-impedance output state. */
  canUseTriState?: boolean
  /** Whether the pin is configured for tri-state operation, not its instantaneous impedance. */
  isUsingTriState?: boolean
  /** Whether the pin supports an open-collector output. */
  canUseOpenCollector?: boolean
  /** Whether the pin is configured as an open-collector output. */
  isUsingOpenCollector?: boolean
  /** Whether the pin supports an open-emitter output. */
  canUseOpenEmitter?: boolean
  /** Whether the pin is configured as an open-emitter output. */
  isUsingOpenEmitter?: boolean
  capabilities?: Array<PinCapability>
  activeCapabilities?: Array<PinCapability>
  activeCapability?: PinCapability
  providesPower?: boolean
  requiresPower?: boolean
  providesGround?: boolean
  requiresGround?: boolean
  providesVoltage?: string | number
  requiresVoltage?: string | number
  /**
   * Allowed relative deviation from requiresVoltage, e.g. 0.05 or "5%" for ±5%.
   * Parsed as a fraction from 0 to 1; omitted values remain undefined.
   */
  requiredVoltageTolerance?: number | string
  doNotConnect?: boolean
  includeInBoardPinout?: boolean
  highlightColor?: string
  mustBeConnected?: boolean
  canUseInternalPullup?: boolean
  isUsingInternalPullup?: boolean
  needsExternalPullup?: boolean
  canUseInternalPulldown?: boolean
  isUsingInternalPulldown?: boolean
  needsExternalPulldown?: boolean
  canUseOpenDrain?: boolean
  isUsingOpenDrain?: boolean
  canUsePushPull?: boolean
  isUsingPushPull?: boolean
  shouldHaveDecouplingCapacitor?: boolean
  recommendedDecouplingCapacitorCapacitance?: string | number
  isGpio?: boolean
  /** Mark a software-controllable pin that must have an explicit control decision. Omitted is unknown. */
  isSoftwareControl?: boolean
  /** Firmware control requires an output GPIO. firmware_shutdown explicitly permits losing controller power and does not promise firmware wake. Fixed levels and external control are checked against connectivity. Omitted modes are errors on isSoftwareControl pins. */
  firmwareControlMode?: FirmwareControlMode
  /** Local supply pin names/numbers switched by this control. Used to detect a controller disabling its own supply. */
  controlledPowerPins?: string[]
  /** Required support hardware for this pin or its selected peripheral mode. Unlike shouldHaveDecouplingCapacitor, absence is an error. */
  requiresDecouplingCapacitor?: boolean
  /** Local return pin name/number. Defaults to explicitly marked ground pins on the same component. */
  decouplingGroundPin?: string
  /** Minimum required nominal capacitance, farads for numbers or SI units for strings. No default. */
  minDecouplingCapacitance?: string | number
  /** Maximum required nominal capacitance, farads for numbers or SI units for strings. No default. */
  maxDecouplingCapacitance?: string | number
}

export const pinAttributeMap = z.object({
  isInput: z.boolean().optional(),
  isOutput: z.boolean().optional(),
  isBidirectional: z.boolean().optional(),
  isPassive: z.boolean().optional(),
  canUseTriState: z.boolean().optional(),
  isUsingTriState: z.boolean().optional(),
  canUseOpenCollector: z.boolean().optional(),
  isUsingOpenCollector: z.boolean().optional(),
  canUseOpenEmitter: z.boolean().optional(),
  isUsingOpenEmitter: z.boolean().optional(),
  capabilities: z.array(pinCapability).optional(),
  activeCapabilities: z.array(pinCapability).optional(),
  activeCapability: pinCapability.optional(),
  providesPower: z.boolean().optional(),
  requiresPower: z.boolean().optional(),
  providesGround: z.boolean().optional(),
  requiresGround: z.boolean().optional(),
  providesVoltage: z.union([z.string(), z.number()]).optional(),
  requiresVoltage: z.union([z.string(), z.number()]).optional(),
  requiredVoltageTolerance: z
    .union([
      z.number(),
      z
        .string()
        .trim()
        .regex(
          /^(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?\s*%?$/,
          "Expected a tolerance fraction or percentage",
        )
        .transform((value) =>
          value.endsWith("%")
            ? Number(value.slice(0, -1)) / 100
            : Number(value),
        ),
    ])
    .pipe(z.number().finite().min(0).max(1))
    .optional(),
  doNotConnect: z.boolean().optional(),
  includeInBoardPinout: z.boolean().optional(),
  highlightColor: z.string().optional(),
  mustBeConnected: z.boolean().optional(),
  canUseInternalPullup: z.boolean().optional(),
  isUsingInternalPullup: z.boolean().optional(),
  needsExternalPullup: z.boolean().optional(),
  canUseInternalPulldown: z.boolean().optional(),
  isUsingInternalPulldown: z.boolean().optional(),
  needsExternalPulldown: z.boolean().optional(),
  canUseOpenDrain: z.boolean().optional(),
  isUsingOpenDrain: z.boolean().optional(),
  canUsePushPull: z.boolean().optional(),
  isUsingPushPull: z.boolean().optional(),
  shouldHaveDecouplingCapacitor: z.boolean().optional(),
  recommendedDecouplingCapacitorCapacitance: z
    .union([z.string(), z.number()])
    .optional(),
  isGpio: z.boolean().optional(),
  isSoftwareControl: z.boolean().optional(),
  firmwareControlMode: firmware_control_mode.optional(),
  controlledPowerPins: z.array(z.string().min(1)).optional(),
  requiresDecouplingCapacitor: z.boolean().optional(),
  decouplingGroundPin: z.string().min(1).optional(),
  minDecouplingCapacitance:
    source_pin_attributes.shape.min_decoupling_capacitance,
  maxDecouplingCapacitance:
    source_pin_attributes.shape.max_decoupling_capacitance,
})

expectTypesMatch<PinAttributeMap, z.input<typeof pinAttributeMap>>(true)
