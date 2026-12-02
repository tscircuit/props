import { expect, test } from "bun:test"
import "bun-match-svg"
import {
  rectSolderPasteProps,
  solderPasteProps,
  type RectSolderPasteProps,
  type SolderPasteProps,
} from "../lib"

const rectangle = {
  shape: "rect",
  width: "2mm",
  height: "1mm",
  pcbRotation: "30deg",
} as const

const authoredRectangle: RectSolderPasteProps = {
  ...rectangle,
  // @ts-expect-error Repro: the public rect props type omits cornerRadius.
  cornerRadius: "400um",
}
const publicProps: SolderPasteProps = authoredRectangle

const cases = [
  {
    name: "numeric mm",
    props: { ...rectangle, cornerRadius: 0.4 },
    radius: 0.4,
  },
  {
    name: "unit string",
    props: { ...rectangle, cornerRadius: "0.4mm" },
    radius: 0.4,
  },
  { name: "typed micrometers", props: publicProps, radius: 0.4 },
  {
    name: "mils",
    props: { ...rectangle, cornerRadius: "10mil" },
    radius: 0.254,
  },
  {
    name: "explicit zero",
    props: { ...rectangle, cornerRadius: 0 },
    radius: 0,
  },
]

for (const [name, schema] of [
  ["rectSolderPasteProps", rectSolderPasteProps],
  ["solderPasteProps", solderPasteProps],
] as const) {
  for (const input of cases) {
    // Parsing happens outside test.failing so setup errors cannot satisfy it.
    const parsed = schema.parse(input.props)
    test.failing(`${name} retains cornerRadius from ${input.name}`, () => {
      expect(parsed).toHaveProperty("cornerRadius")
      expect(Reflect.get(parsed, "cornerRadius")).toBeCloseTo(input.radius, 8)
    })
  }

  const invalidResults = [true, null, {}, "not-a-distance"].map(
    (cornerRadius) => schema.safeParse({ ...rectangle, cornerRadius }).success,
  )
  test.failing(`${name} rejects invalid cornerRadius distances`, () => {
    expect(invalidResults).toEqual([false, false, false, false])
  })

  test(`${name} leaves an omitted radius unset and preserves placement`, () => {
    const parsed = schema.parse(rectangle)
    expect(parsed).toMatchObject({
      shape: "rect",
      width: 2,
      height: 1,
      pcbRotation: 30,
    })
    expect(parsed).not.toHaveProperty("cornerRadius")
  })
}

test("circle and pill paste keep their existing radius props", () => {
  expect(solderPasteProps.parse({ shape: "circle", radius: "0.5mm" })).toEqual({
    shape: "circle",
    radius: 0.5,
  })
  expect(
    solderPasteProps.parse({
      shape: "pill",
      width: 2,
      height: 1,
      radius: "0.4mm",
    }),
  ).toMatchObject({ shape: "pill", width: 2, height: 1, radius: 0.4 })
})

test("visualize requested and parsed rectangular paste geometry", async () => {
  const examples = [
    {
      label: "Numeric: 0.4 mm",
      props: { ...rectangle, pcbRotation: 0, cornerRadius: 0.4 },
      radius: 0.4,
    },
    { label: "400 um / 30 degrees", props: authoredRectangle, radius: 0.4 },
    {
      label: "Radius omitted",
      props: { ...rectangle, pcbRotation: 0 },
      radius: 0,
    },
    {
      label: "Explicit zero",
      props: { ...rectangle, cornerRadius: 0 },
      radius: 0,
    },
  ]
  // A schema diagnostic, independent of Core and downstream paste renderers.
  const preview = (
    x: number,
    y: number,
    width: number,
    height: number,
    radius: number,
    rotation: number,
  ) =>
    `<rect x="${-width * 35}" y="${-height * 35}" width="${width * 70}" height="${height * 70}" rx="${radius * 70}" ry="${radius * 70}" transform="translate(${x} ${y}) rotate(${-rotation})" fill="#696969"/>`
  const geometry = examples
    .map(({ label, props, radius }, index) => {
      const parsed = solderPasteProps.parse(props)
      if (parsed.shape !== "rect") throw new Error("Expected rectangular paste")
      const parsedRadius: unknown = Reflect.get(parsed, "cornerRadius")
      if (parsedRadius !== undefined && typeof parsedRadius !== "number") {
        throw new Error("Expected a parsed radius in mm")
      }
      const x = 125 + index * 230
      return `<text x="${x}" y="55" text-anchor="middle">${label}</text>
      ${preview(x, 135, 2, 1, radius, parsed.pcbRotation ?? 0)}
      ${preview(x, 295, parsed.width, parsed.height, parsedRadius ?? 0, parsed.pcbRotation ?? 0)}`
    })
    .join("\n")
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="390" viewBox="0 0 960 390">
    <rect width="960" height="390" fill="white"/>
    <g font-family="sans-serif" font-size="16" fill="#202020">
      <text x="20" y="25">Solder paste props: requested versus parsed aperture geometry</text>
      <text x="20" y="85">Requested</text>
      <text x="20" y="235">After props validation</text>
      ${geometry}
    </g>
  </svg>`
  await expect(svg).toMatchSvgSnapshot(import.meta.path)
})
