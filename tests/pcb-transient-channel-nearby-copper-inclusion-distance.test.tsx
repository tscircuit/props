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
  [0, 0],
  ["0mm", 0],
  ["1mm", 1],
  [1, 1],
  [" 750µm ", 0.75],
  ["10mil", 0.254],
] satisfies Array<
  [PcbTransientChannelSimulationProps["nearbyCopperInclusionDistance"], number]
>)(
  "a transient channel simulation normalizes %p to %p mm",
  (distance, millimeters) => {
    const element = (
      <simulation.pcbtransientchannelsimulation
        bitRate="50Mbps"
        nearbyCopperInclusionDistance={distance}
      />
    )

    expect(
      pcbTransientChannelSimulationProps.parse(element.props),
    ).toHaveProperty("nearbyCopperInclusionDistance", millimeters)
  },
)

test.each([-1, Infinity, NaN, "-1mm", "1e999mm"])(
  "a transient channel simulation rejects invalid nearby copper distance %p",
  (nearbyCopperInclusionDistance) => {
    expect(
      pcbTransientChannelSimulationProps.safeParse({
        bitRate: "50Mbps",
        nearbyCopperInclusionDistance,
      }).success,
    ).toBe(false)
  },
)

test("omitting the nearby copper inclusion distance leaves the simulator default", () => {
  expect(
    pcbTransientChannelSimulationProps.parse({ bitRate: "50Mbps" }),
  ).not.toHaveProperty("nearbyCopperInclusionDistance")
})
