import { expect, test } from "bun:test"
import { traceProps, type TraceProps } from "lib/components/trace"

// Ensure traceProps allows arbitrary schStroke values

test("parses arbitrary schStroke and highlightColor on trace", () => {
  const raw: TraceProps = {
    from: "A",
    to: "B",
    routingPhaseIndex: 1,
    schStroke: "green",
    highlightColor: "#123456",
  }
  const parsed = traceProps.parse(raw)
  expect(parsed.routingPhaseIndex).toBe(1)
  expect(parsed.schStroke).toBe("green")
  expect(parsed.highlightColor).toBe("#123456")
})

test("accepts nullable routingPhaseIndex on trace", () => {
  const raw: TraceProps = {
    from: "A",
    to: "B",
    routingPhaseIndex: null,
  }
  const parsed = traceProps.parse(raw)
  expect(parsed.routingPhaseIndex).toBeNull()
})

test("parses minTraceClearance in millimeters for all trace forms", () => {
  const traces: TraceProps[] = [
    { from: "A", to: "B", minTraceClearance: "10mil" },
    { start: "A", end: "B", minTraceClearance: "0.254mm" },
    { path: ["A", "B", "C"], minTraceClearance: 0.254 },
  ]
  for (const trace of traces) {
    expect(traceProps.parse(trace).minTraceClearance).toBeCloseTo(0.254)
  }
})

test("distinguishes omitted, zero, and invalid trace clearances", () => {
  const trace = { from: "A", to: "B" }
  expect(traceProps.parse(trace).minTraceClearance).toBeUndefined()
  expect(
    traceProps.parse({ ...trace, minTraceClearance: 0 }).minTraceClearance,
  ).toBe(0)
  const invalid = [-0.1, "-0.1mm", Infinity, NaN, "invalid", null]
  for (const minTraceClearance of invalid) {
    const result = traceProps.safeParse({ ...trace, minTraceClearance })
    expect(result.success).toBe(false)
  }
})

test("accepts pin selector strings within pcbPath", () => {
  const raw: TraceProps = {
    from: "U1.1",
    to: "U1.2",
    pcbPath: ["U1.3", { x: 0, y: 0 }, "J1.1"],
  }

  const parsed = traceProps.parse(raw)

  expect(parsed.pcbPath).toEqual(["U1.3", { x: 0, y: 0 }, "J1.1"])
})

test("accepts multiple pcbPaths", () => {
  const raw: TraceProps = {
    from: "U1.1",
    to: "U1.2",
    pcbPaths: [
      ["U1.3", { x: 0, y: 0 }, "J1.1"],
      [{ x: 1, y: 2 }, "J1.2", { x: 3, y: 4 }],
    ],
  }

  const parsed = traceProps.parse(raw)

  expect(parsed.pcbPaths).toEqual([
    ["U1.3", { x: 0, y: 0 }, "J1.1"],
    [{ x: 1, y: 2 }, "J1.2", { x: 3, y: 4 }],
  ])
})

test("accepts pcbPath via entries with toLayer", () => {
  const raw: TraceProps = {
    from: "U1.1",
    to: "U1.2",
    pcbPath: [
      { x: 0, y: 0 },
      { x: 1, y: 2, via: true, toLayer: "bottom" },
      { x: 3, y: 4 },
    ],
  }

  const parsed = traceProps.parse(raw)

  expect(parsed.pcbPath).toEqual([
    { x: 0, y: 0 },
    { x: 1, y: 2, via: true, toLayer: "bottom" },
    { x: 3, y: 4 },
  ])
})

test("supports pcbStraightLine flag", () => {
  const raw: TraceProps = {
    from: "A",
    to: "B",
    pcbStraightLine: true,
  }

  const parsed = traceProps.parse(raw)

  expect(parsed.pcbStraightLine).toBe(true)
})

test("supports limiting the maximum number of PCB vias", () => {
  const raw: TraceProps = {
    from: "A",
    to: "B",
    maxViaCount: 0,
  }

  const parsed = traceProps.parse(raw)

  expect(parsed.maxViaCount).toBe(0)
  expect(() => traceProps.parse({ ...raw, maxViaCount: -1 })).toThrow()
  expect(() => traceProps.parse({ ...raw, maxViaCount: 1.5 })).toThrow()
})

test("accepts start/end aliases for trace endpoints", () => {
  const raw: TraceProps = {
    start: "A",
    end: "B",
  }

  const parsed = traceProps.parse(raw)

  expect(parsed).toMatchObject({
    start: "A",
    end: "B",
  })
})
