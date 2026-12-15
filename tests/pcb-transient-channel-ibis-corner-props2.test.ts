import { expect, test } from "bun:test"
import { pcbTransientChannelSimulationProps } from "../lib/simulation/pcb-transient-channel-simulation"

test("a channel simulation rejects an unknown IBIS corner", () => {
  expect(
    pcbTransientChannelSimulationProps.safeParse({
      bitRate: "1066Mbps",
      ibisCorner: "slow",
    }).success,
  ).toBe(false)
})
