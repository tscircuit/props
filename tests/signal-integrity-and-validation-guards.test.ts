import { describe, expect, test } from "bun:test"
import { fanoutBoundaryPadding } from "lib/common/fanoutBoundaryPadding"
import {
  signalBitRate,
  signalDurationOrUi,
  signalTimeOrUi,
} from "lib/common/signal-integrity"
import { panelProps } from "lib/components/panel"
import { pcbDriverReceiverChannelProps } from "lib/simulation/pcb-driver-receiver-channel"

describe("signal integrity, fanout padding, and panel validation guards", () => {
  test("pcbDriverReceiverChannelProps rejects PRBS seeds < 1, empty receiverRef arrays, and blank names", () => {
    const zeroSeed = pcbDriverReceiverChannelProps.safeParse({
      name: "DQ0",
      driverRef: ".U1 > .A1",
      receiverRef: ".U2 > .B1",
      pattern: "prbs7",
      seed: 0,
    })
    expect(zeroSeed.success).toBe(false)
    if (!zeroSeed.success) {
      expect(zeroSeed.error.issues[0]?.message).toContain("1..127")
    }

    const negSeed = pcbDriverReceiverChannelProps.safeParse({
      name: "DQ0",
      driverRef: ".U1 > .A1",
      receiverRef: ".U2 > .B1",
      pattern: "prbs15",
      seed: -3,
    })
    expect(negSeed.success).toBe(false)

    expect(
      pcbDriverReceiverChannelProps.safeParse({
        name: "DQ0",
        driverRef: ".U1 > .A1",
        receiverRef: [],
      }).success,
    ).toBe(false)

    expect(
      pcbDriverReceiverChannelProps.safeParse({
        name: "   ",
        driverRef: ".U1 > .A1",
        receiverRef: ".U2 > .B1",
      }).success,
    ).toBe(false)

    expect(
      pcbDriverReceiverChannelProps.safeParse({
        name: "DQ0",
        driverRef: ".U1 > .A1",
        receiverRef: ".U2 > .B1",
        pattern: "prbs7",
        seed: 1,
      }).success,
    ).toBe(true)
  })

  test("signal-integrity rejects Infinity in signalBitRate (with custom message) and signalTimeOrUi", () => {
    const infRate = signalBitRate.safeParse("InfinityMbps")
    expect(infRate.success).toBe(false)
    if (!infRate.success) {
      expect(infRate.error.issues[0]?.message).toContain(
        "Expected a bit rate in bit/s",
      )
    }

    expect(signalTimeOrUi.safeParse(Number.POSITIVE_INFINITY).success).toBe(
      false,
    )
    expect(signalDurationOrUi.safeParse(Number.POSITIVE_INFINITY).success).toBe(
      false,
    )
  })

  test("fanoutBoundaryPadding rejects Infinity for scalar and directional padding", () => {
    expect(
      fanoutBoundaryPadding.safeParse(Number.POSITIVE_INFINITY).success,
    ).toBe(false)
    expect(
      fanoutBoundaryPadding.safeParse({ top: Number.POSITIVE_INFINITY })
        .success,
    ).toBe(false)
    expect(
      fanoutBoundaryPadding.safeParse({ top: 0, left: "1mm" }).success,
    ).toBe(true)
  })

  test("panelProps rejects non-positive, fractional, or non-finite row and col counts", () => {
    for (const bad of [0, -2, 1.5, Number.POSITIVE_INFINITY, Number.NaN]) {
      expect(panelProps.safeParse({ name: "P1", row: bad }).success).toBe(false)
      expect(panelProps.safeParse({ name: "P1", col: bad }).success).toBe(false)
    }
    expect(panelProps.safeParse({ name: "P1", row: 2, col: 3 }).success).toBe(
      true,
    )
  })
})
