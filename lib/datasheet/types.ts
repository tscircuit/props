import type { ReactNode } from "react"
import type { DatasheetTimingDiagramProps } from "./timingdiagram"

type Content = Exclude<ReactNode, boolean | null | undefined>
type PaperSize = "letter" | "a4"
type Start = "flow" | "page"

interface Named {
  name?: string
}

interface Container extends Named {
  children?: Content
}

/** PDF points from the top-left of the page. Omit minX to use the page margin. */
interface Region {
  minX?: number
  minY: number
  width?: number
  height?: number
  framed?: boolean
}

interface FigureFrame extends Named {
  alt: string
  caption?: string
  size?: "compact" | "regular" | "wide"
  numbered?: boolean
  region?: Region
}

interface PlotAxis {
  label: string
  domain?: [min: number, max: number]
  /** Strictly increasing values within the domain, if supplied. */
  ticks?: number[]
}

export interface DatasheetDocumentPropsInput extends Container {
  part: string
  title: string
  subtitle?: string
  revision: string
  /** Calendar date in YYYY-MM-DD format. */
  date: string
  author?: string
  /** The running header uses the author's logo when supplied. */
  logo?: { src: string; alt: string; href?: string }
  source?: { code: string; edition: string; url: string }
  paperSize?: PaperSize
  sectionNumbering?: "decimal" | "none"
}

/** JSX inputs indexed by the element name, e.g. DatasheetPropsInput["table"]. */
export interface DatasheetPropsInput {
  document: DatasheetDocumentPropsInput
  timingdiagram: DatasheetTimingDiagramProps
  page: Container & {
    paperSize?: PaperSize | "a4_landscape"
    runningTitle?: string
  }
  region: Container & Region
  section: Container & {
    title: string
    subtitle?: string
    level?: number
    start?: Start
    layout?: "packaging" | "outline"
    region?: Region
  }
  header: Container & { title: string; region?: Region }
  group: Container
  columns: Container
  contents: Named & { depth?: number; start?: Start }
  p: Named & { children: Content; tone?: "body" | "note" }
  ref: { to: string; children?: string }
  code: Named & { children: string }
  list: Named & {
    ordered?: boolean
    items: Array<string | { text: string; items: string[] }>
  }
  links: Named & { items: Array<[title: string, url: string]> }
  equation: Named & { latex: string; alt: string }
  table: Named & {
    caption?: string
    /** Prefix a caption with its table number. Captioned tables are numbered by default. */
    showTableNumber?: boolean
    /** Measurement conditions printed above the table that apply to every row. */
    testConditions?: string
    columns: string[]
    rows: Array<Array<string | number>>
    /** Relative weights, one per column. */
    widths?: number[]
    /** Minimum printed row height in PDF points. */
    minRowHeight?: number
    mergeColumns?: string[]
    groups?: Array<{ title: string; span: number }>
    rowGroups?: Array<{ start: number; title: string }>
    notes?: string[]
  }
  image: FigureFrame & { src: string }
  schematic: FigureFrame & {
    children: Content
    showComponentValues?: boolean
    aspectRatio?: number
    viewport?: { minX: number; minY: number; maxX: number; maxY: number }
    labelWeight?: "normal" | "bold"
  }
  pinstate: {
    /** Pin to annotate, e.g. "U1.PR1". */
    pin: string
    lowLabel: string
    highLabel: string
    /** CSS color for the two labels and their step symbol. */
    color?: string
  }
  plot: Named & {
    caption: string
    xAxis: PlotAxis
    yAxis: PlotAxis
    series: Array<{ name: string; points: Array<[x: number, y: number]> }>
    legend?: "below" | "top_left" | "top_right"
    numbered?: boolean
    region?: Region
  }
  pinout: Named & {
    caption: string
    /** Each physical pin number must be unique. Signal names may repeat. */
    pins: Array<
      [
        pinNumber: number,
        name: string,
        electricalType: string,
        description: string,
      ]
    >
    view?: "top" | "bottom"
    outline?: "dip" | "small_outline"
    packageLabels?: string[]
    numbered?: boolean
    showTable?: boolean
  }
}

type WithDefaults<Props, Keys extends keyof Props> = Props &
  Required<Pick<Props, Keys>>

export type DatasheetDocumentProps = WithDefaults<
  DatasheetDocumentPropsInput,
  "paperSize" | "sectionNumbering"
>

/** Parsed props. Values supplied by validation defaults are always present. */
export interface DatasheetProps extends DatasheetPropsInput {
  document: DatasheetDocumentProps
  section: WithDefaults<DatasheetPropsInput["section"], "start">
  contents: WithDefaults<DatasheetPropsInput["contents"], "depth">
  p: WithDefaults<DatasheetPropsInput["p"], "tone">
  list: WithDefaults<DatasheetPropsInput["list"], "ordered">
  image: WithDefaults<DatasheetPropsInput["image"], "size">
  schematic: WithDefaults<DatasheetPropsInput["schematic"], "size">
  pinout: WithDefaults<DatasheetPropsInput["pinout"], "view" | "showTable">
}
