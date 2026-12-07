# Proposal for the `datasheet` JSX namespace

A datasheet author supplies the content once. Core can then assign figure and table numbers, resolve references, lay out pins and paginate the same material for print. The public namespace is `datasheet`. Documentation imports it from `tscircuit` as `ds`. Authors can also import it by name and write `<datasheet.document>`. This package defines the authoring types and the corresponding `datasheetProps` validators. The JSX and print compiler run in the datasheet prototype today. Upstream core integration is a follow-up.

## An example page

The logo is an author-provided asset. The example uses the tscircuit icon and wordmark together. A document without a logo has an unbranded header.

```tsx
import { datasheet as ds } from "tscircuit"

export default (
  <ds.document
    part="NE555" title="Timer application notes" revision="A" date="2026-12-05" paperSize="a4"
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
| `ds.document` | Part, title, ISO date, revision and optional source, author, logo or `paperSize` | Sets the running header, paper size and numbering. Defaults to US Letter and decimal section numbering. |
| `ds.section`, `ds.header` | Titled children, optional stable name | Section contributes to the outline. Header groups material under an in-flow heading. |
| `ds.contents`, `ds.ref` | Optional contents depth (default 2), reference target by name | Builds the contents and resolves references to numbered sections, tables and figures. |
| `ds.page`, `ds.region` | Optional `paperSize` or running title on a page, or a region with `minX` (left edge) and `minY` (top edge) | A page inherits the document size unless it specifies its own, e.g. `paperSize="a4_landscape"`. Region coordinates are in PDF points from the page’s top-left corner. Section, header, image, plot and schematic also accept a `region` prop. |
| `ds.columns`, `ds.group` | Children in reading order | Arranges column groups or keeps related material together. |
| `ds.p`, `ds.code` | Inline text and formatting or a literal code string | Paragraphs accept `strong`, `em`, `code`, `sub`, `sup`, `a` and `ds.ref`. Use `tone="note"` for a note. |
| `ds.list`, `ds.links`, `ds.equation` | List items, link text and URLs, or LaTeX math in `latex` with a plain-language `alt` | Formats lists, links and equations. |
| `ds.table` | Column headings and rows of strings/numbers, optional caption, test conditions, header spans, row groups and notes | Typesets the table. Each row must match the number of columns. |
| `ds.image` | Asset path, alternative text, optional caption | Fits an existing figure into the document. |
| `ds.schematic` | Native circuit elements, alternative text and optional caption | Lays out the circuit for print. |
| `ds.pinstate` | Pin, low-state label, high-state label and optional CSS color | Draws a labeled step beside the pin inside a schematic. |
| `ds.pinout` | Pin tuples `[number, name, electrical type, function]` | Derives the dual-row pin view and its pin table. Defaults to top view with the table enabled. |
| `ds.plot` | Two labeled axes and named series of numeric points | Fits omitted axis domains and ticks to the data. |

For a positioned page, `region={{ minX: 44, minY: 72, width: 240 }}` sets the left edge 44 points from the left of the page and the top edge 72 points below the top. Omit `minX` to use the page margin. The same coordinates work on `<ds.region>`.

### Showing what is inside a chip

A functional diagram can show that a pull-down resistor is built into U1. Use the chip’s existing `internalCircuit` prop to group the internal parts, and `schShowInternalCircuit` to display them. Inside that group, `pin.SEL` and `pin.GND` refer to U1’s package pins.

```tsx
<ds.schematic alt="U1 has a built-in 10 kΩ pull-down from SEL to GND.">
  <chip name="U1" pinLabels={{ pin1: "SEL", pin2: "GND" }}
    schShowInternalCircuit internalCircuit={
      <internalcircuit schPackageOutlineStyle="box">
        <resistor name="R1" resistance="10k"
          connections={{ pin1: "pin.SEL", pin2: "pin.GND" }} />
      </internalcircuit>
    } />
</ds.schematic>
```

The `box` style encloses the internal parts. Use `pins_only` to draw the package pins and omit the surrounding rectangle. Omitting the style leaves the native schematic’s presentation in effect.

### Pin-state annotations

In manual mode, the TPS2117 selects VIN2 when PR1 is low and VIN1 when it is high. The `ds.pinstate` child puts those two labels next to PR1. Its optional `color` applies to the labels and the step between them. The annotation adds no electrical connection.

```tsx
<ds.schematic caption="TPS2117 manual input selection"
  alt="With MODE high, driving PR1 low selects VIN2 and driving it high selects VIN1.">
  <chip name="U1" manufacturerPartNumber="TPS2117"
    pinLabels={{ pin1: "GND", pin2: "VOUT", pin3: "VIN1", pin4: "PR1",
      pin5: "MODE", pin6: "VIN2", pin7: "VOUT", pin8: "ST" }}
    schPinArrangement={{ leftSide: [3, 4, 5, 6], rightSide: [2, 7, 8, 1] }}
    internallyConnectedPins={[[2, 7]]} schCombineSameNamedPins />
  <trace from="U1.VIN1" to="net.VIN1" />
  <trace from="U1.MODE" to="net.VIN1" />
  <trace from="U1.pin2" to="net.OUT" />
  <ds.pinstate pin="U1.PR1" lowLabel="VIN2" highLabel="VIN1" color="#b22222" />
</ds.schematic>
```

U1 has two VOUT pins on the same side of its symbol. They are internally connected and only pin 2 is wired here, so `schCombineSameNamedPins` asks for one VOUT label with the pin numbers 2 and 7. Pins with separate connections or annotations keep their own labels. The option belongs to each chip and also applies in ordinary schematics.

### Specification tables

`testConditions` prints the conditions that apply to every row above the table. A caption normally receives the next table number. Use `showTableNumber={false}` to print just the caption text. The rows contain exactly the cells the author supplies.

```tsx
<ds.table caption="Calculated pull-up current" showTableNumber={false}
  testConditions="5 V across an ideal resistor"
  columns={["Resistance (kΩ)", "Current (mA)"]}
  rows={[[10, 0.5], [100, 0.05]]} />
```

### Characteristic plots

A characteristic curve takes measured points and axis labels. Here the legend sits in the upper-right corner.

```tsx
<ds.plot caption="Output sweep" legend="top_right"
  xAxis={{ label: "Input (V)" }} yAxis={{ label: "Output (V)" }}
  series={[{ name: "Sweep 1", points: [[0, 0], [1, 0.8], [2, 1.7]] }]} />
```

### Analog timing waveforms

`ds.timingdiagram` sets the time axis for its children. Each `ds.timingdiagram.analogwaveform` supplies a name and ordered `[time, value]` samples starting at zero. Use `timeUnit="%"` for a 0–100 relative axis. For seconds, milliseconds, microseconds or nanoseconds, give the duration in the selected unit.

```tsx
import { datasheet as ds } from "tscircuit"

<ds.timingdiagram name="startup" timeUnit="us" duration={20}>
  <ds.timingdiagram.analogwaveform
    name="VOUT" unit="V" range={[0, 3.3]}
    points={[[0, 0], [5, 0], [12, 3.3], [20, 3.3]]}
  />
</ds.timingdiagram>
```

Use `datasheetProps.timingdiagram.parse(...)` and `datasheetProps.timingdiagram.analogwaveform.parse(...)` for validation. When migrating earlier examples, replace `ds.timing` with `ds.timingdiagram` and `ds.analog` with `ds.timingdiagram.analogwaveform`. The sample data and time units carry over directly.

## Package contract and compatibility

```ts
import { datasheetProps, type DatasheetPropsInput } from "@tscircuit/props"

const document: DatasheetPropsInput["document"] = {
  part: "NE555", title: "Timer application notes", revision: "A", date: "2026-12-05",
}
const parsed = datasheetProps.document.parse(document)
```

`DatasheetPropsInput` describes JSX inputs. `DatasheetProps` includes parse-time defaults. Every element also exports its validator by name. For example, `datasheetHeaderProps` is the same validator as `datasheetProps.header`. React children pass through for core to compile. Resolving named targets, deriving pin geometry, laying out schematics, and generating the PDF belong to the compiler and renderers.

To adapt the prototype, use `ds.image` for an image, `minX` and `minY` for region edges, and `latex` for equation source. A schematic needs only its children and accessible description. Move a chip’s internal parts into its `internalCircuit`, and write one `ds.pinstate` child for each annotated pin. Use `xAxis` and `yAxis` for plot axes. Multiword enum values use snake case, including `a4_landscape`, `pins_only`, `top_left` and `top_right`.
