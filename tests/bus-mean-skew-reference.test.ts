import { expect, test } from "bun:test"
import { busProps } from "../lib/components/bus"

test("declares mean-based bus skew while preserving the range default", () => {
  const connections = ["DQ0", "DQ1"]
  const meanBus = busProps.parse({
    connections,
    maxLengthSkew: "2.54mm",
    lengthSkewReference: "mean",
  })
  expect(meanBus.lengthSkewReference).toBe("mean")
  expect(meanBus.maxLengthSkew).toBe(2.54)
  expect(busProps.parse({ connections }).lengthSkewReference).toBeUndefined()
  expect(() =>
    busProps.parse({ connections, lengthSkewReference: "unknown" }),
  ).toThrow()
})
