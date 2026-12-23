# Packaging and FDM plates

`packagingProps` describes a carton and what goes in it. The carton can be a
standalone root. `manufacturingProps.fdm` describes jobs that use existing parts,
including foam pieces. A job does not change the product's BOM. This package
exports input types and parsers. The following TSX shows the intended Core API
once the namespaced elements are registered.

## A box with a tray and a plain pad

```tsx
<packaging.box name="kit" innerWidth="150mm" innerHeight="90mm" innerDepth="40mm">
  <packaging.item name="sensor" size={{ x: 80, y: 40, z: 20 }} clearance="1mm" />
  <packaging.foaminsert name="foam">
    <packaging.foamlayer name="tray" thickness="32mm" pocketFace="top" />
    <packaging.foamlayer name="pad" thickness="8mm" pocketFace="none" />
  </packaging.foaminsert>
</packaging.box>
```

The sensor needs an 82 × 42 × 22 mm pocket. The parser retains the measured size
and clearance separately. The geometry generator will calculate the cut.

- `innerWidth`, `innerHeight` and `innerDepth` are positive inside dimensions
  along X, Y and Z. Deduct `sideClearance` twice from X and Y and `lidClearance`
  once from Z. Both gaps default to zero and must leave positive space.
- Each item has a `name` and a positive integer `quantity` that defaults to one.
  An optional `productId` identifies a product for a fixed design. Each item
  supplies exactly one shape.

| Item input | Meaning | Clearance rule |
| --- | --- | --- |
| `size={{ x, y, z }}` | Measured rectangular extent | Specify a per-side `clearance`, including zero |
| `partRef=".unit > .case"` | Existing assembled geometry | Same rule as `size` |
| `pocketSize={{ x, y, z }}` | Finished rectangular cut | Additional `clearance` is an error |
| `clearanceModelUrl="./cut.stl"` | Finished shaped cut | Additional `clearance` is an error |

A generated `foaminsert` has named `foamlayer` children in bottom-to-top order.
Each has a positive `thickness` and an explicit `pocketFace`. A lower `"top"`
and upper `"bottom"` share a layout at their facing surfaces. `"none"` leaves
the piece uncut. Select the resulting tray as `.kit > .foam > .tray`.

For a fixed insert pass `design` and omit children. Supply an `id`, an
`insertSize` in XYZ, a nonempty `contents` list of `{ productId, quantity }`
and a nonempty `parts` map. Each key names a solid with a `modelUrl`. Optional
`packedRotation` axes rotate about the model origin, followed by an optional XYZ
`packedPosition`. Omitted transforms leave the model in its local pose. Each
optional `regions` entry names a modifier mesh with its own `modelUrl` in the
solid's frame. Set `required` to true to require a corresponding print override.

## A job for just the tray

```tsx
<manufacturing.fdm.plate
  name="tray-print"
  slicerEngine="orcaslicer"
  profile={{ printer: "p1s-0.4", filament: "tpu-95a", process: "tray" }}
>
  <manufacturing.fdm.part
    partRef=".kit > .foam > .tray"
    plateRotation="90deg"
    infillPattern="grid"
    infillDensity="8%"
  />
</manufacturing.fdm.plate>
```

A plate requires a name and a `profile` with three nonempty preset names.
The host supplies those presets. Provide either a single `partRef` on the plate
or one or more `part` children. Each part selects a printable solid and can
include `modifier` children. Each modifier selects a local `regionRef` and
sets at least one override. It follows the parent transform and adds no material.

Overrides inherit from profile to part to region. Omission preserves the
inherited value. An explicit zero is retained.

| Setting | Input | Parsed value |
| --- | --- | --- |
| `wallLoops` | Nonnegative safe integer | Count |
| `infillPattern` | Nonempty pattern name | Trimmed string |
| `infillDensity`, `seamGap` | Percent string from `"0%"` to `"100%"` | Percentage points, e.g. `"7.1%"` becomes `7.1` |
| `outerWallSpeed` | Positive number or `"87.5mm/s"` | mm/s |
| `plateRotation` (part only) | Degrees or an angle string | Counterclockwise degrees about plate Z |

## Integration and compatibility

`PlatformConfig.slicerEngineMap` maps names to versioned `SlicerEngine` instances.
A plate's `slicerEngine` overrides `defaultSlicerEngine`. Both are optional.
`ProjectConfig` only accepts the default name for slicing. There is no implicit
engine. Parsing preserves the adapter instance without executing it.

Core must validate child kinds, resolve selectors, check the contents and fit
of the box, and check required regions. At export, resolve the presets and
validate engine capabilities. Supply solids and modifier STL bytes in the same
plate coordinates in mm, with placement applied once. The adapter handles
any machine-specific belt transform. A project 3MF and a sliced 3MF have
distinct artifact kinds.

All additions are opt-in. Existing projects need no migration. There are no
aliases. The new elements reject unknown props. Names, selectors and asset
paths are trimmed. Map keys must already be unpadded. Numeric distances are
mm. Unit strings accept mm, cm, m, µm, um, nm, in, mil and ft. Positions may be
signed. All distances and angles must be finite. The URL parser also unwraps
default imports. JSX children are preserved for Core.
