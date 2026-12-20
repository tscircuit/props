import { describe, expect, test } from "bun:test"
import { analogDigitalStimulusProps } from "lib/components/analogdigitalstimulus"
import { fabricationNoteRectProps } from "lib/components/fabrication-note-rect"
import { pcbNoteRectProps } from "lib/components/pcb-note-rect"
import { silkscreenCircleProps } from "lib/components/silkscreen-circle"
import { silkscreenRectProps } from "lib/components/silkscreen-rect"

describe("fabricationNoteRectProps", () => {
  test("enforces finite positive width/height and finite non-negative strokeWidth/cornerRadius", () => {
    expect(
      fabricationNoteRectProps.safeParse({ width: 0, height: 4 }).success,
    ).toBe(false)
    expect(
      fabricationNoteRectProps.safeParse({ width: 4, height: -2 }).success,
    ).toBe(false)
    expect(
      fabricationNoteRectProps.safeParse({
        width: 4,
        height: 4,
        strokeWidth: -0.1,
      }).success,
    ).toBe(false)
    expect(
      fabricationNoteRectProps.safeParse({
        width: 4,
        height: 4,
        cornerRadius: -0.2,
      }).success,
    ).toBe(false)
    expect(
      fabricationNoteRectProps.safeParse({
        width: 4,
        height: 4,
        strokeWidth: 0,
        cornerRadius: 0,
      }).success,
    ).toBe(true)
  })
})

describe("analogDigitalStimulusProps", () => {
  const validStimulus = {
    name: "stim1",
    simulationRef: ".sim1",
    sourcePinRef: ".U1 > .TX",
    bitDuration: "10ns",
    startTime: "0ns",
    initialState: 0 as const,
    transmittedData: {
      transmissionType: "bits" as const,
      bits: "0101",
      repeat: false,
    },
  }

  test("rejects whitespace-only name, simulationRef, and sourcePinRef", () => {
    expect(
      analogDigitalStimulusProps.safeParse({
        ...validStimulus,
        name: "   ",
      }).success,
    ).toBe(false)
    expect(
      analogDigitalStimulusProps.safeParse({
        ...validStimulus,
        simulationRef: "\t",
      }).success,
    ).toBe(false)
    expect(
      analogDigitalStimulusProps.safeParse({
        ...validStimulus,
        sourcePinRef: "  ",
      }).success,
    ).toBe(false)
  })
})

describe("silkscreenCircleProps", () => {
  test("enforces finite positive radius and finite non-negative strokeWidth", () => {
    expect(silkscreenCircleProps.safeParse({ radius: 0 }).success).toBe(false)
    expect(silkscreenCircleProps.safeParse({ radius: -1 }).success).toBe(false)
    expect(
      silkscreenCircleProps.safeParse({ radius: Number.POSITIVE_INFINITY })
        .success,
    ).toBe(false)
    expect(
      silkscreenCircleProps.safeParse({ radius: 2, strokeWidth: -0.1 }).success,
    ).toBe(false)
    expect(
      silkscreenCircleProps.safeParse({ radius: 2, strokeWidth: 0 }).success,
    ).toBe(true)
  })
})

describe("silkscreenRectProps", () => {
  test("enforces finite positive width/height and finite non-negative strokeWidth/cornerRadius", () => {
    expect(silkscreenRectProps.safeParse({ width: 0, height: 2 }).success).toBe(
      false,
    )
    expect(
      silkscreenRectProps.safeParse({ width: 2, height: -1 }).success,
    ).toBe(false)
    expect(
      silkscreenRectProps.safeParse({
        width: 2,
        height: 2,
        strokeWidth: -0.1,
      }).success,
    ).toBe(false)
    expect(
      silkscreenRectProps.safeParse({
        width: 2,
        height: 2,
        cornerRadius: -0.5,
      }).success,
    ).toBe(false)
    expect(
      silkscreenRectProps.safeParse({
        width: 2,
        height: 2,
        strokeWidth: 0,
        cornerRadius: 0,
      }).success,
    ).toBe(true)
  })
})

describe("pcbNoteRectProps", () => {
  test("enforces finite positive width/height and finite non-negative strokeWidth/cornerRadius", () => {
    expect(pcbNoteRectProps.safeParse({ width: -2, height: 4 }).success).toBe(
      false,
    )
    expect(
      pcbNoteRectProps.safeParse({
        width: 4,
        height: Number.POSITIVE_INFINITY,
      }).success,
    ).toBe(false)
    expect(
      pcbNoteRectProps.safeParse({
        width: 4,
        height: 4,
        strokeWidth: -0.2,
      }).success,
    ).toBe(false)
    expect(
      pcbNoteRectProps.safeParse({
        width: 4,
        height: 4,
        cornerRadius: Number.NaN,
      }).success,
    ).toBe(false)
    expect(
      pcbNoteRectProps.safeParse({
        width: 4,
        height: 4,
        strokeWidth: 0.1,
        cornerRadius: 0,
      }).success,
    ).toBe(true)
  })
})
