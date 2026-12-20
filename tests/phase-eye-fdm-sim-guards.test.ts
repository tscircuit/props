import { describe, expect, test } from "bun:test"
import { analogSimulationProps } from "lib/components/analogsimulation"
import { autoroutingPhaseProps } from "lib/components/autoroutingphase"
import { enclosureFdmBoxProps } from "lib/enclosure/fdm/box"
import { simulationEyeDiagramProps } from "lib/simulation/simulation-eye-diagram"

describe("analogSimulationProps timing guards", () => {
  test("rejects non-positive duration/timePerStep and out-of-range startTime", () => {
    expect(analogSimulationProps.safeParse({ duration: 0 }).success).toBe(false)
    expect(analogSimulationProps.safeParse({ duration: -5 }).success).toBe(
      false,
    )
    expect(analogSimulationProps.safeParse({ timePerStep: 0 }).success).toBe(
      false,
    )
    expect(analogSimulationProps.safeParse({ startTime: -1 }).success).toBe(
      false,
    )
    expect(
      analogSimulationProps.safeParse({ duration: "1ms", startTime: "2ms" })
        .success,
    ).toBe(false)
  })
})

describe("autoroutingPhaseProps region bounds guards", () => {
  test("rejects non-finite and inverted region bounds", () => {
    expect(
      autoroutingPhaseProps.safeParse({
        reroute: true,
        region: { minX: 10, maxX: 2, minY: 0, maxY: 5 },
      }).success,
    ).toBe(false)
    expect(
      autoroutingPhaseProps.safeParse({
        reroute: true,
        region: { minX: 0, maxX: 5, minY: 8, maxY: 1 },
      }).success,
    ).toBe(false)
    expect(
      autoroutingPhaseProps.safeParse({
        reroute: true,
        region: {
          minX: 0,
          maxX: Number.POSITIVE_INFINITY,
          minY: 0,
          maxY: 5,
        },
      }).success,
    ).toBe(false)
  })
})

describe("simulationEyeDiagramProps guards", () => {
  test("rejects blank name/simulationRef and inverted numeric time windows", () => {
    expect(
      simulationEyeDiagramProps.safeParse({
        name: "   ",
        simulationRef: "ddr3",
      }).success,
    ).toBe(false)
    expect(
      simulationEyeDiagramProps.safeParse({
        name: "eye1",
        simulationRef: "",
      }).success,
    ).toBe(false)
    expect(
      simulationEyeDiagramProps.safeParse({
        name: "eye1",
        simulationRef: "ddr3",
        startTime: "10ns",
        endTime: "5ns",
      }).success,
    ).toBe(false)
    expect(
      simulationEyeDiagramProps.safeParse({
        name: "eye1",
        simulationRef: "ddr3",
        startTime: "5ns",
        endTime: "5ns",
      }).success,
    ).toBe(false)
  })
})

describe("enclosureFdmBoxProps guards", () => {
  test("rejects whitespace-only boardRef and non-positive or non-finite box dimensions", () => {
    expect(
      enclosureFdmBoxProps.safeParse({
        boardRef: "   ",
      }).success,
    ).toBe(false)
    expect(
      enclosureFdmBoxProps.safeParse({
        boardRef: ".main-board",
        width: -10,
      }).success,
    ).toBe(false)
    expect(
      enclosureFdmBoxProps.safeParse({
        boardRef: ".main-board",
        wallThickness: 0,
      }).success,
    ).toBe(false)
    expect(
      enclosureFdmBoxProps.safeParse({
        boardRef: ".main-board",
        depth: Number.POSITIVE_INFINITY,
      }).success,
    ).toBe(false)
  })
})
