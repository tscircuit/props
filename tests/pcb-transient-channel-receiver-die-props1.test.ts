import { expect, test } from "bun:test"
import { pcbTransientChannelSimulationProps } from "../lib/simulation/pcb-transient-channel-simulation"

test("a channel simulation keeps probeAtReceiverDie", () => {
  expect(
    pcbTransientChannelSimulationProps.parse({
      bitRate: "1066Mbps",
      probeAtReceiverDie: true,
    }),
  ).toStrictEqual({
    bitRate: 1066e6,
    allowUnroutedTraces: false,
    probeAtReceiverDie: true,
  })
})
