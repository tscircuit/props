import { expect, test } from "bun:test"
import { copperPourProps } from "lib/components/copper-pour"

test("minimum copper width on a solid pour", () => {
  const pour = { layer: "top", connectsTo: "net.GND" }
  const parsed = copperPourProps.parse({ ...pour, minWidth: "150um" })

  expect(parsed).not.toHaveProperty("minWidth")
})
