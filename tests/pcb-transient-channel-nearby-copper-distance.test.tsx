import { expect, test } from "bun:test"
import {
  type PcbTransientChannelSimulationProps,
  pcbTransientChannelSimulationProps,
} from "../lib/simulation/pcb-transient-channel-simulation"

const simulation = {
  pcbtransientchannelsimulation: (_props: PcbTransientChannelSimulationProps) =>
    null,
}

test.each([
  ["1mm", 1],
  [1, 1],
  [" 750µm ", 0.75],
  ["10mil", 0.254],
] as const)(
  "a transient channel simulation normalizes %p to %p mm",
  (distance, millimeters) => {
    const element = (
      <simulation.pcbtransientchannelsimulation
        bitRate="50Mbps"
        nearbyCopperDistance={distance}
      />
    )

    expect(
      pcbTransientChannelSimulationProps.parse(element.props),
    ).toHaveProperty("nearbyCopperDistance", millimeters)
  },
)

test.each([0, -1, Infinity, NaN, "0mm", "-1mm", "1e999mm", "1ms", " "])(
  "a transient channel simulation rejects invalid nearby copper distance %p",
  (nearbyCopperDistance) => {
    expect(
      pcbTransientChannelSimulationProps.safeParse({
        bitRate: "50Mbps",
        nearbyCopperDistance,
      }).success,
    ).toBe(false)
  },
)
