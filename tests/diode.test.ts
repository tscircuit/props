import { expect, test } from "bun:test"
import { diodeProps, type DiodeProps } from "lib/components/diode"
import { z } from "zod"

test("should parse diode props with single string connections", () => {
  const rawProps: DiodeProps = {
    name: "diode",
    connections: {
      anode: "net.VCC",
      cathode: "net.GND",
    },
  }

  const parsedProps = diodeProps.parse(rawProps)

  expect(parsedProps.connections).toEqual({
    anode: "net.VCC",
    cathode: "net.GND",
  })
})

test("should parse diode props with array connections", () => {
  const rawProps: DiodeProps = {
    name: "diode",
    connections: {
      anode: ["net.VCC", "net.5V"],
      cathode: ["net.GND", "net.0V"],
    },
  }

  const parsedProps = diodeProps.parse(rawProps)

  expect(parsedProps.connections).toEqual({
    anode: ["net.VCC", "net.5V"],
    cathode: ["net.GND", "net.0V"],
  })
})

test("should parse diode props with mixed string and array connections", () => {
  const rawProps: DiodeProps = {
    name: "diode",
    connections: {
      anode: "net.VCC",
      cathode: ["net.GND", "net.0V"],
    },
  }

  const parsedProps = diodeProps.parse(rawProps)

  expect(parsedProps.connections).toEqual({
    anode: "net.VCC",
    cathode: ["net.GND", "net.0V"],
  })
})

test("should parse diode props with all connection keys", () => {
  const rawProps: DiodeProps = {
    name: "diode",
    connections: {
      anode: "net.VCC",
      cathode: "net.GND",
      pin1: "net.PIN1",
      pin2: "net.PIN2",
      pos: "net.POS",
      neg: "net.NEG",
    },
  }
  const parsedProps = diodeProps.parse(rawProps)
  expect(parsedProps.connections).toEqual({
    anode: "net.VCC",
    cathode: "net.GND",
    pin1: "net.PIN1",
    pin2: "net.PIN2",
    pos: "net.POS",
    neg: "net.NEG",
  })
})

test("should reject connections with invalid keys", () => {
  // Demonstrate that invalid keys throw a ZodError
  expect(() => {
    diodeProps.parse({
      name: "diode",
      connections: {
        invalidKey: "net.INVALID", // This should cause a parsing error
        anode: "net.VCC",
      } as unknown as DiodeProps,
    })
  }).toThrow(z.ZodError)
})

test("should handle empty string and array connection values", () => {
  const rawProps: DiodeProps = {
    name: "diode",
    connections: {
      anode: "", // Empty string
      cathode: [], // Empty array
    },
  }
  const parsedProps = diodeProps.parse(rawProps)
  expect(parsedProps.connections).toEqual({
    anode: "",
    cathode: [],
  })
})

test("should allow optional connections", () => {
  const rawProps: DiodeProps = {
    name: "diode",
  }
  const parsedProps = diodeProps.parse(rawProps)
  expect(parsedProps.connections).toBeUndefined()
})

test("should parse diode pinLabels", () => {
  const rawProps: DiodeProps<"A" | "K"> = {
    name: "diode",
    pinLabels: {
      anode: "A",
      cathode: "K",
      pin1: "A",
      pin2: "K",
    },
  }

  const parsedProps = diodeProps.parse(rawProps)

  expect(parsedProps.pinLabels).toEqual({
    anode: "A",
    cathode: "K",
    pin1: "A",
    pin2: "K",
  })
})

test("should reject diode pinLabels with invalid pin keys", () => {
  expect(() => {
    diodeProps.parse({
      name: "diode",
      pinLabels: {
        gate: "G",
      },
    })
  }).toThrow(z.ZodError)
})

test("should reject diode pinLabels with invalid schematic labels", () => {
  expect(() => {
    diodeProps.parse({
      name: "diode",
      pinLabels: {
        anode: "A-B",
      },
    })
  }).toThrow(z.ZodError)
})

// New tests for diode variants

test("should default to standard variant when no variant is specified", () => {
  const rawProps: DiodeProps = {
    name: "diode",
  }
  const parsedProps = diodeProps.parse(rawProps)
  expect({
    variant: parsedProps.variant,
    standard: parsedProps.standard,
    schottky: parsedProps.schottky,
    zener: parsedProps.zener,
    photo: parsedProps.photo,
    tvs: parsedProps.tvs,
  }).toMatchInlineSnapshot(`
    {
      "photo": false,
      "schottky": false,
      "standard": true,
      "tvs": false,
      "variant": "standard",
      "zener": false,
    }
  `)
})

test("should set the schottky flag when variant is schottky", () => {
  const rawProps: DiodeProps = {
    name: "diode",
    variant: "schottky",
  }
  const parsedProps = diodeProps.parse(rawProps)

  expect({
    variant: parsedProps.variant,
    standard: parsedProps.standard,
    schottky: parsedProps.schottky,
    zener: parsedProps.zener,
    photo: parsedProps.photo,
    tvs: parsedProps.tvs,
  }).toMatchInlineSnapshot(`
    {
      "photo": false,
      "schottky": true,
      "standard": false,
      "tvs": false,
      "variant": "schottky",
      "zener": false,
    }
  `)
})

test("should set the zener flag when variant is zener", () => {
  const rawProps: DiodeProps = {
    name: "diode",
    variant: "zener",
  }
  const parsedProps = diodeProps.parse(rawProps)

  expect({
    variant: parsedProps.variant,
    standard: parsedProps.standard,
    schottky: parsedProps.schottky,
    zener: parsedProps.zener,
    photo: parsedProps.photo,
    tvs: parsedProps.tvs,
  }).toMatchInlineSnapshot(`
    {
      "photo": false,
      "schottky": false,
      "standard": false,
      "tvs": false,
      "variant": "zener",
      "zener": true,
    }
  `)
})

test("should set the photo flag when variant is photo", () => {
  const rawProps: DiodeProps = {
    name: "diode",
    variant: "photo",
  }
  const parsedProps = diodeProps.parse(rawProps)

  expect({
    variant: parsedProps.variant,
    standard: parsedProps.standard,
    schottky: parsedProps.schottky,
    zener: parsedProps.zener,
    photo: parsedProps.photo,
    tvs: parsedProps.tvs,
  }).toMatchInlineSnapshot(`
    {
      "photo": true,
      "schottky": false,
      "standard": false,
      "tvs": false,
      "variant": "photo",
      "zener": false,
    }
  `)
})

test("should set the tvs flag when variant is tvs", () => {
  const rawProps: DiodeProps = {
    name: "diode",
    variant: "tvs",
  }
  const parsedProps = diodeProps.parse(rawProps)

  expect({
    variant: parsedProps.variant,
    standard: parsedProps.standard,
    schottky: parsedProps.schottky,
    zener: parsedProps.zener,
    photo: parsedProps.photo,
    tvs: parsedProps.tvs,
  }).toMatchInlineSnapshot(`
    {
      "photo": false,
      "schottky": false,
      "standard": false,
      "tvs": true,
      "variant": "tvs",
      "zener": false,
    }
  `)
})

test("should reject invalid variant values", () => {
  expect(() => {
    diodeProps.parse({
      name: "diode",
      variant: "invalid-variant" as any,
    })
  }).toThrow(z.ZodError)
})

test("should throw error when multiple variant flags are set directly", () => {
  expect(() => {
    diodeProps.parse({
      name: "diode",
      schottky: true,
      zener: true,
    } as DiodeProps)
  }).toThrow("Exactly one diode variant must be enabled")
})

test("should accept variant with connections", () => {
  const rawProps: DiodeProps = {
    name: "diode",
    variant: "schottky",
    connections: {
      anode: "net.VCC",
      cathode: "net.GND",
    },
  }
  const parsedProps = diodeProps.parse(rawProps)

  expect({
    variant: parsedProps.variant,
    schottky: parsedProps.schottky,
    connections: parsedProps.connections,
  }).toMatchInlineSnapshot(`
    {
      "connections": {
        "anode": "net.VCC",
        "cathode": "net.GND",
      },
      "schottky": true,
      "variant": "schottky",
    }
  `)
})

test("should parse schOrientation for diode", () => {
  const raw = {
    name: "d1",
    schOrientation: "horizontal",
  }
  const parsed = diodeProps.parse(raw)
  expect(parsed.schOrientation).toBe("horizontal")
})

test("should preserve avalanche flag and sync variant for all boolean shorthands", () => {
  const variants = [
    "standard",
    "schottky",
    "zener",
    "avalanche",
    "photo",
    "tvs",
  ] as const

  for (const variant of variants) {
    const parsed = diodeProps.parse({
      name: "D1",
      [variant]: true,
    })

    expect(parsed.variant).toBe(variant)
    for (const flag of variants) {
      expect(parsed[flag]).toBe(flag === variant)
    }
  }
})

test("should set the avalanche flag when variant is avalanche", () => {
  const parsed = diodeProps.parse({
    name: "D1",
    variant: "avalanche",
  })

  expect(parsed.variant).toBe("avalanche")
  expect(parsed.avalanche).toBe(true)
  expect(parsed.standard).toBe(false)
})

test("should accept matching variant and boolean shorthand", () => {
  const parsed = diodeProps.parse({
    name: "D1",
    variant: "avalanche",
    avalanche: true,
  })

  expect(parsed.variant).toBe("avalanche")
  expect(parsed.avalanche).toBe(true)
  expect(parsed.standard).toBe(false)
})

test("should reject conflicting variant and boolean shorthand", () => {
  expect(() => {
    diodeProps.parse({
      name: "D1",
      variant: "zener",
      schottky: true,
    })
  }).toThrow(z.ZodError)

  expect(() => {
    diodeProps.parse({
      name: "D1",
      variant: "standard",
      avalanche: true,
    })
  }).toThrow(z.ZodError)

  expect(() => {
    diodeProps.parse({
      name: "D1",
      variant: "avalanche",
      avalanche: false,
    })
  }).toThrow(z.ZodError)
})
