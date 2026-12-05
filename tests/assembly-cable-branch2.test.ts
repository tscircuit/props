import { expect, test } from "bun:test"
import { type AssemblyCableProps, assemblyCableProps } from "lib"

test("a branched assembly.cable omits `to` and may state a breakout", () => {
  const cable = {
    name: "SENSOR_SPLIT",
    from: ".J1",
    fromConnectorName: "P1",
    fromConnectorModel: "jst_sh_pins6",
    breakoutDistance: "40mm",
    breakoutDistanceTolerance: 5,
    wireAwg: 28,
  } satisfies AssemblyCableProps
  expect(assemblyCableProps.parse(cable)).toEqual({
    ...cable,
    breakoutDistance: 40,
  })
  for (const invalid of [
    { breakoutDistance: undefined },
    { breakoutDistance: 0 },
    { breakoutDistanceTolerance: -1 },
    { fromConnectorModel: " " },
  ])
    expect(assemblyCableProps.safeParse({ ...cable, ...invalid }).success).toBe(
      false,
    )
})
