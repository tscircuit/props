import {
  type LayerRefInput,
  distance,
  layer_ref,
  supplier_name,
} from "circuit-json"
import { expectTypesMatch } from "lib/typecheck"
import { z } from "zod"
import { type CadModelProp, cadModelProp } from "./cadModel"
import { pcbCoordinate } from "./distance"
import { rotation } from "./rotation"
import { type FootprintProp, footprintProp } from "./footprintProp"
import {
  type KicadFootprintMetadata,
  kicadFootprintMetadata,
} from "./kicadFootprintMetadata"
import {
  type KicadSymbolMetadata,
  kicadSymbolMetadata,
} from "./kicadSymbolMetadata"
import { type PcbStyle, pcbStyle } from "./pcbStyle"
import { type PcbSx, pcbSx } from "./pcbSx"
import { pinAttributeMap, type PinAttributeMap } from "./pinAttributeMap"
import { type SchStyle, schStyle } from "./schStyle"
import { type SymbolProp, symbolProp } from "./symbolProp"
import { url } from "./url"
import { point, type Point } from "./point"

export type PcbPositionMode =
  | "relative_to_group_anchor"
  | "auto"
  | "relative_to_board_anchor"
  | "relative_to_component_anchor"

/** @deprecated Use {@link PcbPositionMode} instead. */
export type PositionMode = PcbPositionMode

export interface PcbLayoutProps {
  pcbX?: string | number
  pcbY?: string | number
  /**
   * Position the left, right, top, or bottom edge of the component. Setting any of these
   * properties changes the anchor used for pcb positioning to the specified edge.
   */
  pcbLeftEdgeX?: string | number
  pcbRightEdgeX?: string | number
  pcbTopEdgeY?: string | number
  pcbBottomEdgeY?: string | number
  pcbOffsetX?: string | number
  pcbOffsetY?: string | number
  pcbRotation?: string | number
  pcbPositionAnchor?: string
  pcbPositionMode?: PcbPositionMode
  shouldBeOnEdgeOfBoard?: boolean
  layer?: LayerRefInput
  pcbMarginTop?: string | number
  pcbMarginRight?: string | number
  pcbMarginBottom?: string | number
  pcbMarginLeft?: string | number
  pcbMarginX?: string | number
  pcbMarginY?: string | number
  pcbStyle?: PcbStyle
  pcbSx?: PcbSx
  /**
   * If true, pcbX/pcbY will be interpreted relative to the parent group
   */
  pcbRelative?: boolean
  /**
   * If true, both pcb and schematic coordinates will be interpreted relative to the parent group
   */
  relative?: boolean
}

export interface CommonLayoutProps {
  pcbX?: string | number
  pcbY?: string | number
  /**
   * Position the left, right, top, or bottom edge of the component. Setting any of these
   * properties changes the anchor used for pcb positioning to the specified edge.
   */
  pcbLeftEdgeX?: string | number
  pcbRightEdgeX?: string | number
  pcbTopEdgeY?: string | number
  pcbBottomEdgeY?: string | number
  pcbOffsetX?: string | number
  pcbOffsetY?: string | number
  pcbRotation?: string | number
  pcbPositionAnchor?: string
  pcbPositionMode?: PcbPositionMode
  shouldBeOnEdgeOfBoard?: boolean

  pcbMarginTop?: string | number
  pcbMarginRight?: string | number
  pcbMarginBottom?: string | number
  pcbMarginLeft?: string | number
  pcbMarginX?: string | number
  pcbMarginY?: string | number
  pcbStyle?: PcbStyle
  pcbSx?: PcbSx

  schMarginTop?: string | number
  schMarginRight?: string | number
  schMarginBottom?: string | number
  schMarginLeft?: string | number
  schMarginX?: string | number
  schMarginY?: string | number

  schX?: string | number
  schY?: string | number
  schRotation?: string | number

  layer?: LayerRefInput
  footprint?: FootprintProp
  symbol?: SymbolProp
  schStyle?: SchStyle

  /**
   * If true, X/Y coordinates will be interpreted relative to the parent group
   */
  relative?: boolean

  /**
   * If true, schX/schY will be interpreted relative to the parent group
   */
  schRelative?: boolean

  /**
   * If true, pcbX/pcbY will be interpreted relative to the parent group
   */
  pcbRelative?: boolean
}

export const pcbLayoutProps = z.object({
  pcbX: pcbCoordinate.optional(),
  pcbY: pcbCoordinate.optional(),
  pcbLeftEdgeX: pcbCoordinate.optional(),
  pcbRightEdgeX: pcbCoordinate.optional(),
  pcbTopEdgeY: pcbCoordinate.optional(),
  pcbBottomEdgeY: pcbCoordinate.optional(),
  pcbOffsetX: distance.optional(),
  pcbOffsetY: distance.optional(),
  pcbRotation: rotation.optional(),
  pcbPositionAnchor: z.string().optional(),
  pcbPositionMode: z
    .enum([
      "relative_to_group_anchor",
      "auto",
      "relative_to_board_anchor",
      "relative_to_component_anchor",
    ])
    .optional(),
  shouldBeOnEdgeOfBoard: z.boolean().optional(),
  layer: layer_ref.optional(),
  pcbMarginTop: distance.optional(),
  pcbMarginRight: distance.optional(),
  pcbMarginBottom: distance.optional(),
  pcbMarginLeft: distance.optional(),
  pcbMarginX: distance.optional(),
  pcbMarginY: distance.optional(),
  pcbStyle: pcbStyle.optional(),
  pcbSx: pcbSx.optional(),
  pcbRelative: z.boolean().optional(),
  relative: z.boolean().optional(),
})
type InferredPcbLayoutProps = z.input<typeof pcbLayoutProps>
expectTypesMatch<PcbLayoutProps, InferredPcbLayoutProps>(true)

export const commonLayoutProps = z.object({
  pcbX: pcbCoordinate.optional(),
  pcbY: pcbCoordinate.optional(),
  pcbLeftEdgeX: pcbCoordinate.optional(),
  pcbRightEdgeX: pcbCoordinate.optional(),
  pcbTopEdgeY: pcbCoordinate.optional(),
  pcbBottomEdgeY: pcbCoordinate.optional(),
  pcbOffsetX: distance.optional(),
  pcbOffsetY: distance.optional(),
  pcbRotation: rotation.optional(),
  pcbPositionAnchor: z.string().optional(),
  pcbPositionMode: z
    .enum([
      "relative_to_group_anchor",
      "auto",
      "relative_to_board_anchor",
      "relative_to_component_anchor",
    ])
    .optional(),
  shouldBeOnEdgeOfBoard: z.boolean().optional(),
  pcbMarginTop: distance.optional(),
  pcbMarginRight: distance.optional(),
  pcbMarginBottom: distance.optional(),
  pcbMarginLeft: distance.optional(),
  pcbMarginX: distance.optional(),
  pcbMarginY: distance.optional(),
  pcbStyle: pcbStyle.optional(),
  pcbSx: pcbSx.optional(),
  schMarginTop: distance.optional(),
  schMarginRight: distance.optional(),
  schMarginBottom: distance.optional(),
  schMarginLeft: distance.optional(),
  schMarginX: distance.optional(),
  schMarginY: distance.optional(),
  schX: distance.optional(),
  schY: distance.optional(),
  schRotation: rotation.optional(),
  layer: layer_ref.optional(),
  footprint: footprintProp.optional(),
  symbol: symbolProp.optional(),
  schStyle: schStyle.optional(),
  relative: z.boolean().optional(),
  schRelative: z.boolean().optional(),
  pcbRelative: z.boolean().optional(),
})

type InferredCommonLayoutProps = z.input<typeof commonLayoutProps>
expectTypesMatch<CommonLayoutProps, InferredCommonLayoutProps>(true)

export type SupplierName =
  | "jlcpcb"
  | "macrofab"
  | "pcbway"
  | "digikey"
  | "mouser"
  | "lcsc"
export type SupplierPartNumbers = { [k in SupplierName]?: string[] }
export interface SupplierProps {
  supplierPartNumbers?: SupplierPartNumbers
}
export const supplierProps = z.object({
  supplierPartNumbers: z.record(supplier_name, z.array(z.string())).optional(),
})

expectTypesMatch<SupplierProps, z.input<typeof supplierProps>>(true)

export interface CommonComponentProps<PinLabel extends string = string>
  extends CommonLayoutProps {
  key?: any
  name: string
  displayName?: string
  datasheetUrl?: string
  pinAttributes?: Record<PinLabel, PinAttributeMap>
  supplierPartNumbers?: SupplierPartNumbers
  cadModel?: CadModelProp
  /**
   * Maximum physical body envelope in the footprint-local frame (mm,
   * +X right, +Y top, right-handed). Use manufacturer dimensions, independently
   * of copper and courtyard clearance. Parsed into numeric mm; absent by
   * default with no aliases. Core applies the footprint's placement and flip.
   */
  pcbBodyOutline?: Point[]
  kicadFootprintMetadata?: KicadFootprintMetadata
  kicadSymbolMetadata?: KicadSymbolMetadata
  children?: any
  symbolName?: string
  doNotPlace?: boolean
  /**
   * Whether this component is surface mounted. True marks it as SMT; false
   * marks it as through hole. Omit to let core infer the mounting style from
   * the footprint. Parsed unchanged, with no aliases or schema conflicts.
   * Core determines solder paste generation, including for plated-hole pads.
   */
  isSmt?: boolean
  /**
   * Allows the PCB component to hang off the board (e.g. for USB ports or displays)
   */
  allowOffBoard?: boolean
  /**
   * Does this component take up all the space within its bounds on a layer. This is generally true
   * except for when separated pin headers are being represented by a single component (in which case,
   * chips can be placed between the pin headers) or for tall modules where chips fit underneath.
   */
  obstructsWithinBounds?: boolean
  /**
   * Whether to show this component's CAD model as translucent in the 3D viewer.
   */
  showAsTranslucentModel?: boolean
  /** Alias for manufacturerPartNumber. No default; use resolveManufacturerPartNumber to resolve aliases. */
  mpn?: string
  /** Alias for manufacturerPartNumber. Retained for existing circuits. */
  mfn?: string
  /** Manufacturer's part number. Aliases must agree when specified together. */
  manufacturerPartNumber?: string
  /**
   * This component will be drawn as part of this section e.g. "Power"
   */
  schSectionName?: string
  /**
   * This component will be drawn as part of this sheet e.g. "Main"
   */
  schSheetName?: string
}

export const commonComponentProps = commonLayoutProps
  .merge(supplierProps)
  .extend({
    key: z.any().optional(),
    name: z.string(),
    displayName: z.string().optional(),
    schSectionName: z
      .string()
      .optional()
      .describe(
        'This component will be drawn as part of this section e.g. "Power"',
      ),
    schSheetName: z
      .string()
      .optional()
      .describe(
        'This component will be drawn as part of this sheet e.g. "Main"',
      ),
    datasheetUrl: url.optional(),
    cadModel: cadModelProp.optional(),
    pcbBodyOutline: z
      .array(point)
      .min(3)
      .optional()
      .describe(
        "Physical body envelope in footprint-local mm (+X right, +Y top). Use manufacturer maximum dimensions, not pad bounds or courtyard margins. Omit when unknown.",
      ),
    kicadFootprintMetadata: kicadFootprintMetadata.optional(),
    kicadSymbolMetadata: kicadSymbolMetadata.optional(),
    children: z.any().optional(),
    symbolName: z.string().optional(),
    doNotPlace: z.boolean().optional(),
    isSmt: z
      .boolean()
      .optional()
      .describe(
        "Whether this component is surface mounted. True marks it as SMT; false marks it as through hole. Omit to let core infer mounting style from the footprint. Parsed unchanged with no aliases or schema conflicts; core determines solder paste generation, including for plated-hole pads.",
      ),
    allowOffBoard: z
      .boolean()
      .optional()
      .describe(
        "Allows the PCB component to hang off the board (e.g. for USB ports or displays)",
      ),
    obstructsWithinBounds: z
      .boolean()
      .optional()
      .describe(
        "Does this component take up all the space within its bounds on a layer. This is generally true except for when separated pin headers are being represented by a single component (in which case, chips can be placed between the pin headers) or for tall modules where chips fit underneath",
      ),
    showAsTranslucentModel: z
      .boolean()
      .optional()
      .describe(
        "Whether to show this component's CAD model as translucent in the 3D viewer.",
      ),
    pinAttributes: z.record(z.string(), pinAttributeMap).optional(),
    mpn: z.string().describe("Manufacturer Part Number").optional(),
    mfn: z.string().describe("Manufacturer Part Number").optional(),
    manufacturerPartNumber: z.string().optional(),
  })

type InferredCommonComponentProps = z.input<typeof commonComponentProps>
expectTypesMatch<CommonComponentProps, InferredCommonComponentProps>(true)

export const componentProps = commonComponentProps
export type ComponentProps = z.input<typeof componentProps>

export const lrPins = ["pin1", "left", "pin2", "right"] as const
export const lrPolarPins = [
  "pin1",
  "left",
  "anode",
  "pos",
  "pin2",
  "right",
  "cathode",
  "neg",
] as const

export const distanceOrMultiplier = distance.or(z.enum(["2x", "3x", "4x"]))
