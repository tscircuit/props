import { expect, test } from "bun:test"
import { copperPourProps } from "lib/components/copper-pour"

test("minimum copper width on a solid pour", () => {
  const pour = { layer: "top", connectsTo: "net.GND" }
  const parsed = copperPourProps.parse({ ...pour, minWidth: "150um" })

  expect(parsed.minWidth).toBe(0.15)
  expect(copperPourProps.parse({ ...pour, minWidth: 0 }).minWidth).toBe(0)
  expect(copperPourProps.parse(pour).minWidth).toBeUndefined()
  expect(copperPourProps.safeParse({ ...pour, minWidth: -1 }).success).toBe(
    false,
  )
})
