import { expect, test } from "bun:test"
import { switchProps, type SwitchProps } from "../lib/components/switch"

test("should parse switch props with type value", () => {
  const rawProps: SwitchProps = {
    name: "transistor",
    type: "dpst",
  }

  const parsedProps = switchProps.parse(rawProps)
  expect(parsedProps.type).toBe("dpst")
})

test("should parse switch props with flag value", () => {
  const rawProps: SwitchProps = {
    name: "transistor",
    dpst: true,
  }

  const parsedProps = switchProps.parse(rawProps)
  expect(parsedProps.dpst).toBe(true)
})

test("should fail to parse switch props with invalid switch type", () => {
  const rawProps = {
    name: "transistor",
    dpst: false,
  }

  const parsedProps = switchProps.parse(rawProps)
  expect(parsedProps.dpst).toBe(false)
})

test("should parse switch props with connections", () => {
  const rawProps: SwitchProps = {
    name: "switch",
    connections: {
      pin1: ".U1 > .pin1",
    },
  }

  const parsedProps = switchProps.parse(rawProps)
  expect(parsedProps.connections?.pin1).toBe(".U1 > .pin1")
})

test("should parse switch props with noConnect pins", () => {
  const rawProps: SwitchProps = {
    name: "switch",
    type: "spdt",
    noConnect: ["pin3"],
  }

  const parsedProps = switchProps.parse(rawProps)
  expect(parsedProps.noConnect).toEqual(["pin3"])
})

test.each(["spst", "spdt", "dpst", "dpdt"] as const)(
  "%s preserves readonly noConnect aliases with either type syntax",
  (type) => {
    const noConnect = ["UNUSED"] as const
    const rawProps: SwitchProps = {
      name: "SW1",
      type,
      pinLabels: { pin1: "UNUSED" },
      noConnect,
    }
    expect(switchProps.parse(rawProps).noConnect).toEqual(["UNUSED"])
    expect(
      switchProps.parse({ name: "SW1", [type]: true, noConnect }).noConnect,
    ).toEqual(["UNUSED"])
  },
)

test("noConnect is optional and accepts an empty array", () => {
  expect(
    switchProps.parse({ name: "SW1", type: "spdt" }).noConnect,
  ).toBeUndefined()
  expect(switchProps.parse({ name: "SW1", noConnect: [] }).noConnect).toEqual(
    [],
  )
})

test.each(["pin3", [3], ["invalid label"], [""]])(
  "rejects invalid noConnect input %j",
  (noConnect) => {
    expect(switchProps.safeParse({ name: "SW1", noConnect }).success).toBe(
      false,
    )
  },
)

test("should parse rotary switch props", () => {
  const parsedProps = switchProps.parse({
    name: "SW1",
    type: "rotary",
    poles: 4,
    positions: 3,
  })
  expect(parsedProps.type).toBe("rotary")
  expect(parsedProps.rotary).toBe(true)
  expect(parsedProps.poles).toBe(4)
  expect(parsedProps.positions).toBe(3)
})

test("rotary flag shorthand sets type and preserves poles/positions", () => {
  const parsedProps = switchProps.parse({
    name: "SW1",
    rotary: true,
    poles: 2,
    positions: 6,
  })
  expect(parsedProps.type).toBe("rotary")
  expect(parsedProps.poles).toBe(2)
  expect(parsedProps.positions).toBe(6)
})

test("rotary requires poles and positions", () => {
  expect(
    switchProps.safeParse({ name: "SW1", type: "rotary", poles: 4 }).success,
  ).toBe(false)
  expect(switchProps.safeParse({ name: "SW1", rotary: true }).success).toBe(
    false,
  )
})

test("poles and positions are rejected on non-rotary switches", () => {
  expect(
    switchProps.safeParse({
      name: "SW1",
      type: "spdt",
      poles: 4,
      positions: 3,
    }).success,
  ).toBe(false)
})

test("rotary rejects out-of-range poles and positions", () => {
  expect(
    switchProps.safeParse({
      name: "SW1",
      type: "rotary",
      poles: 0,
      positions: 3,
    }).success,
  ).toBe(false)
  expect(
    switchProps.safeParse({
      name: "SW1",
      type: "rotary",
      poles: 2,
      positions: 1,
    }).success,
  ).toBe(false)
  expect(
    switchProps.safeParse({
      name: "SW1",
      type: "rotary",
      poles: 2,
      positions: 2,
    }).success,
  ).toBe(true)
})

test("rotary cannot be combined with other switch type selectors", () => {
  expect(
    switchProps.safeParse({
      name: "SW1",
      rotary: true,
      spdt: true,
      poles: 2,
      positions: 2,
    }).success,
  ).toBe(false)
  expect(
    switchProps.safeParse({
      name: "SW1",
      rotary: true,
      type: "spdt",
      poles: 2,
      positions: 2,
    }).success,
  ).toBe(false)
})
