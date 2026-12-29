import { expect, test } from "bun:test"
import {
  type SilkscreenRectProps,
  silkscreenRectProps,
} from "lib/components/silkscreen-rect"

test("should parse pcbRotation on SilkscreenRectProps", () => {
  const rawProps: SilkscreenRectProps = {
    width: 4,
    height: 2,
    pcbRotation: "30deg",
  }

  const parsed = silkscreenRectProps.parse(rawProps)
  expect(parsed.width).toBe(4)
  expect(parsed.height).toBe(2)
  expect(parsed.pcbRotation).toBe(30)

  const numericParsed = silkscreenRectProps.parse({
    width: 4,
    height: 2,
    pcbRotation: 90,
  })
  expect(numericParsed.pcbRotation).toBe(90)
})
