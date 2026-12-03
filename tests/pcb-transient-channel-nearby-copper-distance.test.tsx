import { expect, test } from "bun:test"
import {
  type PcbTransientChannelSimulationProps,
  pcbTransientChannelSimulationProps,
} from "../lib/simulation/pcb-transient-channel-simulation"

const simulation = {
  pcbtransientchannelsimulation: (_props: PcbTransientChannelSimulationProps) =>
    null,
}

test.failing(
  "a transient channel simulation accepts a nearby copper distance",
  () => {
    const element = (
      <simulation.pcbtransientchannelsimulation
        bitRate="50Mbps"
        // @ts-expect-error The props type does not yet declare the distance.
        nearbyCopperDistance="1mm"
      />
    )

    expect(
      pcbTransientChannelSimulationProps.parse(element.props),
    ).toHaveProperty("nearbyCopperDistance", 1)
  },
)
