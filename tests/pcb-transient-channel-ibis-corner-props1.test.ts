import { expect, test } from "bun:test"
import { pcbTransientChannelSimulationProps } from "../lib/simulation/pcb-transient-channel-simulation"

test("a channel simulation keeps its IBIS corner", () => {
  expect(
    pcbTransientChannelSimulationProps.parse({
      bitRate: "1066Mbps",
      ibisCorner: "maximum",
    }),
  ).toStrictEqual({
    bitRate: 1066e6,
    allowUnroutedTraces: false,
    ibisCorner: "maximum",
  })
})
