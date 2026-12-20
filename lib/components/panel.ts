import { distance, type Distance } from "lib/common/distance"
import { ninePointAnchor } from "lib/common/ninePointAnchor"
import { expectTypesMatch } from "lib/typecheck"
import { z } from "zod"
import { baseGroupProps, type BaseGroupProps } from "./group"

const positivePanelDistance = distance.refine(
  (millimetres) => Number.isFinite(millimetres) && millimetres > 0,
  { message: "Panel size limits must be finite positive distances" },
)

export interface PanelProps
  extends Omit<BaseGroupProps, "height" | "layoutMode" | "width"> {
  width?: Distance
  height?: Distance
  children?: BaseGroupProps["children"]
  anchorAlignment?: z.infer<typeof ninePointAnchor>
  /**
   * If true, prevent a solder mask from being applied to this panel.
   */
  noSolderMask?: boolean
  /**
   * Method used to separate boards in the panel.
   *
   * `outline_routing` creates continuous routed cutouts around each board
   * outline without tabs.
   */
  panelizationMethod?: "tab-routing" | "outline_routing" | "none"
  /** Gap between boards in a panel */
  boardGap?: Distance
  layoutMode?: "grid" | "pack" | "none"
  row?: number
  col?: number
  cellWidth?: Distance
  cellHeight?: Distance
  tabWidth?: Distance
  tabLength?: Distance
  mouseBites?: boolean
  /**
   * If true, the board-to-panel tabs are V-scored instead of perforated with
   * mouse bites. Omitted `mouseBites` then parses as false; explicitly setting
   * both `vScore` and `mouseBites` to true is an error.
   */
  vScore?: boolean
  /** Minimum finished panel width, including edge padding. An auto-sized panel grows to it. No default. */
  minWidth?: Distance
  /** Maximum finished panel width, including edge padding. An automatic grid picks rows and columns to fit it. No default. */
  maxWidth?: Distance
  /** Minimum finished panel height, including edge padding. An auto-sized panel grows to it. No default. */
  minHeight?: Distance
  /** Maximum finished panel height, including edge padding. An automatic grid picks rows and columns to fit it. No default. */
  maxHeight?: Distance
  /** Positive number of evenly spaced tabs per rectangular board edge. Conflicts with <paneltab> children. Omit to preserve automatic tabs. */
  tabCountPerEdge?: number
  edgePadding?: Distance
  edgePaddingLeft?: Distance
  edgePaddingRight?: Distance
  edgePaddingTop?: Distance
  edgePaddingBottom?: Distance
  _subcircuitCachingEnabled?: boolean
}

export const panelProps = baseGroupProps
  .omit({
    width: true,
    height: true,
    layoutMode: true,
    children: true,
  })
  .extend({
    width: distance.optional(),
    height: distance.optional(),
    children: z.any().optional(),
    anchorAlignment: ninePointAnchor.optional(),
    noSolderMask: z.boolean().optional(),
    panelizationMethod: z
      .enum(["tab-routing", "outline_routing", "none"])
      .optional(),
    boardGap: distance.optional(),
    layoutMode: z.enum(["grid", "pack", "none"]).optional(),
    row: z.number().int().positive().optional(),
    col: z.number().int().positive().optional(),
    cellWidth: distance.optional(),
    cellHeight: distance.optional(),
    tabWidth: distance.optional(),
    tabLength: distance.optional(),
    mouseBites: z.boolean().optional(),
    vScore: z.boolean().optional(),
    minWidth: positivePanelDistance.optional(),
    maxWidth: positivePanelDistance.optional(),
    minHeight: positivePanelDistance.optional(),
    maxHeight: positivePanelDistance.optional(),
    tabCountPerEdge: z.number().int().positive().optional(),
    edgePadding: distance.optional(),
    edgePaddingLeft: distance.optional(),
    edgePaddingRight: distance.optional(),
    edgePaddingTop: distance.optional(),
    edgePaddingBottom: distance.optional(),
    _subcircuitCachingEnabled: z.boolean().optional(),
  })
  .refine(
    (panel) =>
      panel.minWidth === undefined ||
      panel.maxWidth === undefined ||
      panel.minWidth <= panel.maxWidth,
    {
      path: ["maxWidth"],
      message: "Panel maxWidth must be greater than or equal to minWidth",
    },
  )
  .refine(
    (panel) =>
      panel.minHeight === undefined ||
      panel.maxHeight === undefined ||
      panel.minHeight <= panel.maxHeight,
    {
      path: ["maxHeight"],
      message: "Panel maxHeight must be greater than or equal to minHeight",
    },
  )
  .refine((panel) => !(panel.mouseBites === true && panel.vScore === true), {
    path: ["vScore"],
    message: "Panel vScore cannot be combined with mouseBites",
  })
  .transform((panel) =>
    panel.vScore === true && panel.mouseBites === undefined
      ? { ...panel, mouseBites: false }
      : panel,
  )

type InferredPanelProps = z.input<typeof panelProps>
expectTypesMatch<PanelProps, InferredPanelProps>(true)
