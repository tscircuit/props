import { expect, test } from "bun:test"
import {
  signalBitRate,
  signalDurationOrUi,
  signalTimeOrUi,
} from "../lib/common/signal-integrity"
import { simulationEyeDiagramProps } from "../lib/simulation/simulation-eye-diagram"

test("signalTimeOrUi rejects non-decimal radix zero prefixes", () => {
  for (const invalid of [
    "0x0UI",
    "0X0UI",
    "0b0UI",
    "0B0UI",
    "0o0UI",
    "0O0UI",
    "0x00UI",
    "0x10UI",
    "InfinityUI",
  ]) {
    expect(signalTimeOrUi.safeParse(invalid).success).toBe(false)
    expect(
      simulationEyeDiagramProps.safeParse({
        name: "eye",
        simulationRef: "sim",
        startTime: invalid,
      }).success,
    ).toBe(false)
  }
})

test("signal-integrity parsers accept valid decimal and scientific notation strings", () => {
  expect(signalTimeOrUi.parse("0UI")).toBe("0UI")
  expect(signalTimeOrUi.parse(" 2.5 ui ")).toBe("2.5UI")
  expect(signalTimeOrUi.parse("1e2UI")).toBe("100UI")
  expect(signalDurationOrUi.parse("0.5UI")).toBe("0.5UI")
  expect(signalDurationOrUi.safeParse("0x0UI").success).toBe(false)
  expect(signalBitRate.parse(" 10 Mbps ")).toBe(10e6)
  expect(signalBitRate.parse("1.5e3kbps")).toBe(1.5e6)
  expect(signalBitRate.safeParse("0x10Mbps").success).toBe(false)
  expect(signalBitRate.safeParse("InfinityMbps").success).toBe(false)
})
