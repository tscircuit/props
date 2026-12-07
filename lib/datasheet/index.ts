import type { z } from "zod"
import {
  datasheetDocumentProps,
  datasheetPageProps,
  datasheetRegionProps,
  datasheetSectionProps,
  datasheetHeaderProps,
  datasheetGroupProps,
  datasheetColumnsProps,
  datasheetContentsProps,
} from "./document"
import {
  datasheetImageProps,
  datasheetPinoutProps,
  datasheetPinStateProps,
  datasheetPlotProps,
  datasheetSchematicProps,
} from "./figures"
import { datasheetTableProps } from "./table"
import {
  datasheetTimingDiagramProps,
  datasheetTimingDiagramAnalogWaveformProps,
} from "./timingdiagram"
import type { DatasheetProps, DatasheetPropsInput } from "./types"
import {
  datasheetParagraphProps,
  datasheetReferenceProps,
  datasheetCodeProps,
  datasheetListProps,
  datasheetLinksProps,
  datasheetEquationProps,
} from "./text"

export * from "./document"
export * from "./figures"
export * from "./table"
export * from "./timingdiagram"
export * from "./text"
export type * from "./types"

/** Author-facing validators for the lowercase datasheet namespace. Core supplies the JSX components. */
export const datasheetProps = {
  document: datasheetDocumentProps,
  page: datasheetPageProps,
  region: datasheetRegionProps,
  section: datasheetSectionProps,
  header: datasheetHeaderProps,
  group: datasheetGroupProps,
  columns: datasheetColumnsProps,
  contents: datasheetContentsProps,
  p: datasheetParagraphProps,
  ref: datasheetReferenceProps,
  code: datasheetCodeProps,
  list: datasheetListProps,
  links: datasheetLinksProps,
  equation: datasheetEquationProps,
  table: datasheetTableProps,
  image: datasheetImageProps,
  schematic: datasheetSchematicProps,
  pinstate: datasheetPinStateProps,
  plot: datasheetPlotProps,
  pinout: datasheetPinoutProps,
  timingdiagram: Object.assign(datasheetTimingDiagramProps, {
    analogwaveform: datasheetTimingDiagramAnalogWaveformProps,
  }),
} as const satisfies {
  [Tag in keyof DatasheetPropsInput]: z.ZodType<
    DatasheetProps[Tag],
    z.ZodTypeDef,
    DatasheetPropsInput[Tag]
  >
}
