import { expect, test } from "bun:test"
import { traceHintProps } from "lib/components/trace-hint"

test("traceHintProps maps toLayer to to_layer on offset and offsets", () => {
  const parsedOffset = traceHintProps.parse({
    for: ".R1 > .pin1",
    offset: { x: "1mm", y: "2mm", via: true, toLayer: "bottom" },
  })
  expect(parsedOffset.offset).toEqual({
    x: 1,
    y: 2,
    via: true,
    to_layer: "bottom",
  })

  const parsedOffsets = traceHintProps.parse({
    for: ".R1 > .pin1",
    offsets: [
      { x: 1, y: 2, via: true, toLayer: "bottom" },
      { x: 3, y: 4, via: true, to_layer: "top", trace_width: 0.25 },
    ],
  })
  expect(parsedOffsets.offsets).toEqual([
    { x: 1, y: 2, via: true, to_layer: "bottom" },
    { x: 3, y: 4, via: true, to_layer: "top", trace_width: 0.25 },
  ])
})

test("traceHintProps rejects invalid toLayer values", () => {
  const result = traceHintProps.safeParse({
    offset: { x: 1, y: 2, via: true, toLayer: "invalid_layer" },
  })
  expect(result.success).toBe(false)
})
