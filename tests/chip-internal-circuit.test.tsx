import { expect, test } from "bun:test"
import {
  chipProps,
  type ChipProps,
  internalCircuitProps,
  type InternalCircuitProps,
  type MosfetProps,
} from "lib"
import { z } from "zod"

interface TscircuitElements {
  chip: ChipProps
  internalcircuit: InternalCircuitProps
  mosfet: MosfetProps
}

declare module "react" {
  namespace JSX {
    interface IntrinsicElements extends TscircuitElements {}
  }
}
declare module "react/jsx-runtime" {
  namespace JSX {
    interface IntrinsicElements extends TscircuitElements {}
  }
}

test("chip internalCircuit accepts an internalcircuit element", () => {
  const internalCircuit = (
    <internalcircuit>
      <mosfet
        name="A"
        channelType="n"
        mosfetMode="enhancement"
        connections={{
          gate: "pin.G1",
          source: "pin.S1",
          drain: "pin.D1",
        }}
      />
      <mosfet
        name="B"
        channelType="n"
        mosfetMode="enhancement"
        connections={{
          gate: "pin.G2",
          source: "pin.S2",
          drain: "pin.D2",
        }}
      />
    </internalcircuit>
  )
  const raw: ChipProps = {
    name: "Q1",
    internalCircuit,
  }

  expect(chipProps.parse(raw).internalCircuit).toBe(internalCircuit)
  expect(internalCircuitProps.parse(internalCircuit.props)).toEqual(
    internalCircuit.props,
  )
})

test("an internal circuit can choose the enclosing package outline on its own chip", () => {
  for (const style of ["box", "pins_only"] as const) {
    const internalCircuit = <internalcircuit schPackageOutlineStyle={style} />
    const chip: ChipProps = {
      name: "U1",
      schShowInternalCircuit: true,
      internalCircuit,
    }
    expect(chipProps.parse(chip).internalCircuit).toBe(internalCircuit)
    expect(
      internalCircuitProps.parse(internalCircuit.props).schPackageOutlineStyle,
    ).toBe(style)
  }
  expect(internalCircuitProps.parse({})).toEqual({})
  expect(
    internalCircuitProps.safeParse({ schPackageOutlineStyle: "pins-only" })
      .success,
  ).toBe(false)
})

test("equivalent-pin display is independently selectable on an ordinary chip", () => {
  const pins: ChipProps = {
    name: "U1",
    pinLabels: { pin2: "VOUT", pin7: "VOUT" },
    internallyConnectedPins: [[2, 7]],
  }
  const combined = chipProps.parse({
    ...pins,
    schCombineEquivalentPins: true,
  } satisfies ChipProps)
  expect(combined.schCombineEquivalentPins).toBe(true)
  expect(combined.internallyConnectedPins).toEqual([[2, 7]])
  expect(combined.pinLabels).toEqual(pins.pinLabels)
  expect(chipProps.parse(pins).schCombineEquivalentPins).toBeUndefined()
  expect(
    chipProps.parse({ ...pins, schCombineEquivalentPins: false })
      .schCombineEquivalentPins,
  ).toBe(false)
  expect(
    chipProps.safeParse({ ...pins, schCombineEquivalentPins: "true" }).success,
  ).toBe(false)
})

test("chip internalCircuit rejects a fragment without the wrapper", () => {
  expect(() =>
    chipProps.parse({
      name: "Q1",
      internalCircuit: (
        <>
          <mosfet name="A" channelType="n" mosfetMode="enhancement" />
        </>
      ),
    }),
  ).toThrow(z.ZodError)
})

test("chip internalCircuit rejects objects that are not React elements", () => {
  expect(() =>
    chipProps.parse({
      name: "Q1",
      internalCircuit: {
        type: "mosfet",
        props: {},
      },
    }),
  ).toThrow(z.ZodError)
})
