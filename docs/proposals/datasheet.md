# Proposal for the `datasheets` JSX namespace

A datasheet author supplies the content once. Core can then assign figure and table numbers, resolve references, lay out pins and paginate the same material for print. The public namespace is `datasheets`. Documentation imports it from `tscircuit` as `ds`. Authors can also import it by name and write `<datasheets.document>`. This package defines the authoring contract as a map of Zod validators, `datasheetsProps`. The JSX and print compiler run in the datasheet prototype today. Upstream core integration is a follow-up.

## An example page

The logo is an author-provided asset. The example uses the tscircuit icon and wordmark together. A document without a logo has an unbranded header.

```tsx
import { datasheets as ds } from "tscircuit"

export default (
  <ds.document
    part="NE555" title="Timer application notes" revision="A" date="2026-12-05"
    logo={{ src: "./assets/tscircuit-icon-and-wordmark.svg", alt: "tscircuit" }}
  >
    <ds.contents />
    <ds.section name="reset" title="Reset input">
      <ds.p>See <ds.ref to="reset-pullup" /> for the reset connection.</ds.p>
      <ds.table name="selected-pins" caption="Selected pins"
        columns={["Pin", "Name", "Function"]}
        rows={[[1, "GND", "Ground"], [4, "RESET", "Active-low reset"]]}
      />
      <ds.schematic name="reset-pullup"
        caption="Reset pull-up" alt="R1 connects the RESET input to VCC.">
        <chip name="U1" pinLabels={{ pin4: "RESET", pin8: "VCC" }} />
        <resistor name="R1" resistance="10k" />
        <trace from=".R1 > .pin1" to=".U1 > .VCC" />
        <trace from=".R1 > .pin2" to=".U1 > .RESET" />
      </ds.schematic>
      <ds.equation latex={String.raw`I = \frac{V}{R}`}
        alt="Current through the pull-up equals the voltage across it divided by its resistance." />
    </ds.section>
  </ds.document>
)
```

## Elements

| Element | Author supplies | Compiler behavior |
| --- | --- | --- |
| `ds.document` | Part, title, ISO date, revision and optional source, author, logo or theme | Sets running header, page size and numbering. Defaults to letter, technical theme and decimal numbering. |
| `ds.section`, `ds.header` | Titled children, optional stable name | Section contributes to the outline. Header groups material under an in-flow heading. |
| `ds.contents`, `ds.ref` | Optional contents depth (default 2), reference target by name | Builds the contents and resolves references to numbered sections, tables and figures. |
| `ds.page`, `ds.region` | Optional paper or running title, or a region with `minX` (left edge) and `minY` (top edge) | Positions content in PDF points from the page's top-left corner. Section, header, image, plot and schematic also accept a `region` prop. Otherwise content flows in source order. |
| `ds.columns`, `ds.group` | Children in reading order | Arranges column groups or keeps related material together. |
| `ds.p`, `ds.code` | Inline text and formatting or a literal code string | Paragraphs accept `strong`, `em`, `code`, `sub`, `sup`, `a` and `ds.ref`. Use `tone="note"` for a note. |
| `ds.list`, `ds.links`, `ds.equation` | List items, link text and URLs, or LaTeX math in `latex` with a plain-language `alt` | Formats lists, links and equations. |
| `ds.table` | Column headings and rows of strings/numbers, optional header spans, row groups, notes and caption | Typesets the table. Each row must match the number of columns. |
| `ds.image` | Asset path, alternative text, optional caption | Fits an existing figure into the document. |
| `ds.schematic` | Native circuit elements, alternative text and optional caption | Lays out the circuit for print. Named groups can show a chip’s internal circuit, and `pinStates` can annotate a pin’s logic levels. |
| `ds.pinout` | Pin tuples `[number, name, electrical type, function]` | Derives the dual-row pin view and its pin table. Defaults to top view with the table enabled. |
| `ds.plot` | Two labeled axes and named series of numeric points | Fits omitted axis domains and ticks to the data. |

For a positioned page, `region={{ minX: 44, minY: 72, width: 240 }}` sets the left edge 44 points from the left of the page and the top edge 72 points below the top. Omit `minX` to use the page margin. The same coordinates work on `<ds.region>`.

In this example `internalSchematicGroupByChip={{ U1: "bias" }}` draws the components in the `bias` group inside U1. The default `box` outline encloses them. Choose `pins_only` to draw the package pins around them without the box. The optional CSS color applies to the pin’s logic-state text and step symbol.

```tsx
<ds.schematic alt="U1 has a 10 kΩ pull-down on its select pin."
  internalSchematicGroupByChip={{ U1: "bias" }} packageOutlineStyle="pins_only"
  pinStates={[{ pin: "U1.SEL", low: "IN2", high: "IN1", color: "#b22222" }]}>
  <chip name="U1" pinLabels={{ pin1: "SEL", pin2: "GND" }} />
  <group name="bias">
    <resistor name="R1" resistance="10k" />
    <trace from=".U1 > .SEL" to=".R1 > .pin1" />
    <trace from=".R1 > .pin2" to=".U1 > .GND" />
  </group>
</ds.schematic>
```

A characteristic curve takes measured points and axis labels. Here the legend sits in the upper-right corner.

```tsx
<ds.plot caption="Output sweep" legend="top_right" x={{ label: "Input (V)" }} y={{ label: "Output (V)" }}
  series={[{ name: "Sweep 1", points: [[0, 0], [1, 0.8], [2, 1.7]] }]} />
```

## Package contract and compatibility

```ts
import { datasheetsProps, type DatasheetsPropsInput } from "@tscircuit/props"

const document: DatasheetsPropsInput["document"] = {
  part: "NE555", title: "Timer application notes", revision: "A", date: "2026-12-05",
}
const parsed = datasheetsProps.document.parse(document)
```

`DatasheetsPropsInput` describes JSX inputs. `DatasheetsProps` includes parse-time defaults. React children pass through for core to compile. Resolving named targets, deriving pin geometry, laying out schematics, and generating the PDF belong to the compiler and renderers.

To adapt the private prototype to this proposal, use `ds.image` for an image, `minX` and `minY` for the region edges, and `latex` for equation source. A schematic needs only its children and accessible description. To show an internal circuit, supply `internalSchematicGroupByChip` and optionally `packageOutlineStyle`. Multiword enum values use snake case, including `technical_classic`, `pins_only`, `top_left` and `top_right`. Timing-diagram authoring is a separate proposal.
