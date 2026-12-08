import { expect, test } from "bun:test"
import {
  enclosureCutoutApertureShapes,
  enclosureCutoutApertureProps,
  type EnclosureCutoutApertureProps,
  enclosureProps,
} from "lib/enclosure"

test("enclosure cutout aperture props normalize dimensions to millimeters", () => {
  const raw: EnclosureCutoutApertureProps = {
    shape: "pill",
    width: "0.144in",
    height: "8.34mm",
    margin: "0.2mm",
    heightDimensionOffset: "6.5mm",
  }

  const parsed = enclosureCutoutApertureProps.parse(raw)

  expect(parsed).toEqual({
    shape: "pill",
    width: expect.any(Number),
    height: 8.34,
    margin: 0.2,
    heightDimensionOffset: 6.5,
  })
  if (parsed.shape === "pill") {
    expect(parsed.width).toBeCloseTo(3.6576)
  }
})

test("exposes cutout aperture props through the enclosure namespace", () => {
  expect(enclosureProps.cutoutaperture).toBe(enclosureCutoutApertureProps)
  expect(enclosureCutoutApertureShapes).toEqual(["pill", "rect", "circle"])

  expect(
    enclosureProps.cutoutaperture.parse({
      shape: "rect",
      width: "4mm",
      height: "2mm",
    }),
  ).toEqual({ shape: "rect", width: 4, height: 2 })

  expect(
    enclosureProps.cutoutaperture.parse({
      shape: "circle",
      radius: "3.25mm",
    }),
  ).toEqual({ shape: "circle", radius: 3.25 })
})

test("enclosure cutout aperture props reject missing geometry and unknown shapes", () => {
  expect(() => enclosureCutoutApertureProps.parse({ shape: "rect" })).toThrow()
  expect(() =>
    enclosureCutoutApertureProps.parse({
      shape: "d_shape",
      diameter: "9mm",
    }),
  ).toThrow()
  expect(() =>
    enclosureCutoutApertureProps.parse({ shape: "oval", width: "4mm" }),
  ).toThrow()
})

test("rejects NaN, non-finite, and non-positive aperture dimensions while allowing negative offsets", () => {
  expect(
    enclosureCutoutApertureProps.safeParse({
      shape: "circle",
      radius: "bad",
    }).success,
  ).toBe(false)
  expect(
    enclosureCutoutApertureProps.safeParse({
      shape: "rect",
      width: 0,
      height: -4,
    }).success,
  ).toBe(false)
  expect(
    enclosureCutoutApertureProps.safeParse({
      shape: "circle",
      radius: "3mm",
      depth: -5,
    }).success,
  ).toBe(false)
  expect(
    enclosureCutoutApertureProps.safeParse({
      shape: "circle",
      radius: "3mm",
      widthDimensionOffset: "oops",
    }).success,
  ).toBe(false)
  expect(
    enclosureCutoutApertureProps.safeParse({
      shape: "rect",
      width: "4mm",
      height: "2mm",
      widthDimensionOffset: "-1.5mm",
      heightDimensionOffset: "-0.5mm",
      margin: 0,
    }).success,
  ).toBe(true)
})
