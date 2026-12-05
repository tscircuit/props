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
      <ds.schematic name="reset-pullup" appearance="print"
        caption="Reset pull-up" alt="R1 connects the RESET input to VCC.">
        <chip name="U1" pinLabels={{ pin4: "RESET", pin8: "VCC" }} />
        <resistor name="R1" resistance="10k" />
        <trace from=".R1 > .pin1" to=".U1 > .VCC" />
        <trace from=".R1 > .pin2" to=".U1 > .RESET" />
      </ds.schematic>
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
| `ds.page`, `ds.region` | Optional paper or running title, or a position in PDF points from the page's top left | Opts into a physical layout. Section, header, image, plot and schematic also accept a `region` prop. Otherwise content flows in source order. |
| `ds.columns`, `ds.group` | Children in reading order | Arranges column groups or keeps related material together. |
| `ds.p`, `ds.code` | Inline text and formatting or a literal code string | Paragraphs accept `strong`, `em`, `code`, `sub`, `sup`, `a` and `ds.ref`. Use `tone="note"` for a note. |
| `ds.list`, `ds.links`, `ds.equation` | List items, label/URL pairs, or TeX plus accessible text | Formats lists, links and equations. |
| `ds.table` | Column headings and rows of strings/numbers, optional header spans, row groups, notes and caption | Typesets the table. Each row must match the number of columns. |
| `ds.image` | Asset path, alternative text, optional caption | Fits an existing figure into the document. |
| `ds.schematic` | Native circuit elements, alternative text and optional caption | Renders the circuit. Print appearance implies signal-flow layout unless explicitly overridden. Package expansion and pin-state annotations require signal-flow layout. |
| `ds.pinout` | Pin tuples `[number, name, electrical type, function]` | Derives the dual-row pin view and its pin table. Defaults to top view with the table enabled. |
| `ds.plot` | Two labeled axes and named series of numeric points | Fits omitted axis domains and ticks to the data. |

For example, a characteristic curve needs only the measured points and axis labels.

```tsx
<ds.plot caption="Output sweep" x={{ label: "Input (V)" }} y={{ label: "Output (V)" }}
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

Existing upstream TSX is unaffected. Prototype authors can rename `ds.figure` to `ds.image` with the same image props. The prototype's optional symbol helpers compose standard schematic children and do not need public props tags. Timing-diagram authoring can be reviewed independently of this namespace.
