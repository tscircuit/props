import { expect, test } from "bun:test"
import { boardProps } from "../lib/components/board"
import {
  groupProps,
  partsEngine,
  subcircuitGroupProps,
  type PartsEngine,
} from "../lib/components/group"
import { platformConfig } from "../lib/platformConfig"

test("partsEngine preserves valid PartsEngine objects", () => {
  const engine: PartsEngine = {
    findPart: async () => ({}),
  }

  expect(partsEngine.parse(engine)).toBe(engine)
  expect(platformConfig.parse({ partsEngine: engine }).partsEngine).toBe(engine)
  expect(subcircuitGroupProps.parse({ partsEngine: engine }).partsEngine).toBe(
    engine,
  )
  const parsedGroup = groupProps.parse({
    subcircuit: true,
    partsEngine: engine,
  })
  expect(parsedGroup.subcircuit).toBe(true)
  if (parsedGroup.subcircuit) {
    expect(parsedGroup.partsEngine).toBe(engine)
  }
  expect(boardProps.parse({ partsEngine: engine }).partsEngine).toBe(engine)
})

test("partsEngine rejects non-objects and invalid findPart implementations without throwing", () => {
  for (const invalidEngine of [
    null,
    false,
    123,
    "invalid",
    {},
    { findPart: null },
    { findPart: true },
  ]) {
    expect(partsEngine.safeParse(invalidEngine).success).toBe(false)
    expect(
      platformConfig.safeParse({ partsEngine: invalidEngine }).success,
    ).toBe(false)
    expect(
      subcircuitGroupProps.safeParse({ partsEngine: invalidEngine }).success,
    ).toBe(false)
    expect(
      groupProps.safeParse({ subcircuit: true, partsEngine: invalidEngine })
        .success,
    ).toBe(false)
    expect(boardProps.safeParse({ partsEngine: invalidEngine }).success).toBe(
      false,
    )
  }
})
