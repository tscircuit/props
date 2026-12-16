import { expect, test } from "bun:test"
import { copperPourProps } from "../lib/components/copper-pour"

test("an isolated copper pour requires explicit null connectivity", () => {
  const props = copperPourProps.parse({ layer: "top", connectsTo: null })
  expect(props.connectsTo).toBeNull()
  expect(copperPourProps.safeParse({ layer: "top" }).success).toBe(false)
})
