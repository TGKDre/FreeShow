import { describe, expect, it } from "vitest"
import { ITEM_MASK_STYLES, getMaskCss, getMaskStyleString, isMasked } from "./itemMask"

describe("isMasked", () => {
    it("accepts the three real mask shapes", () => {
        expect(isMasked("circle")).toBe(true)
        expect(isMasked("ellipse")).toBe(true)
        expect(isMasked("rounded")).toBe(true)
    })

    it("treats absent, none, and unknown values as unmasked", () => {
        expect(isMasked(undefined)).toBe(false)
        expect(isMasked(null)).toBe(false)
        expect(isMasked("none")).toBe(false)
        expect(isMasked("")).toBe(false)
        expect(isMasked("star")).toBe(false)
    })
})

describe("getMaskCss", () => {
    it("returns no styles for absent and none", () => {
        expect(getMaskCss(undefined)).toEqual({})
        expect(getMaskCss("none")).toEqual({})
    })

    it("returns no styles for unknown values", () => {
        expect(getMaskCss("star")).toEqual({})
    })

    it("clips a circle with clip-path", () => {
        expect(getMaskCss("circle")).toEqual({ "clip-path": "circle(50% at 50% 50%)" })
    })

    it("clips an ellipse with clip-path", () => {
        expect(getMaskCss("ellipse")).toEqual({ "clip-path": "ellipse(50% 50% at 50% 50%)" })
    })

    it("rounds corners with border-radius", () => {
        const css = getMaskCss("rounded")
        expect(css["border-radius"]).toBe("12%")
        expect(css["clip-path"]).toBeUndefined()
    })
})

describe("getMaskStyleString", () => {
    it("returns an empty string when unmasked", () => {
        expect(getMaskStyleString(undefined)).toBe("")
        expect(getMaskStyleString("none")).toBe("")
    })

    it("serializes the mask declarations", () => {
        expect(getMaskStyleString("circle")).toBe("clip-path: circle(50% at 50% 50%);")
        expect(getMaskStyleString("rounded")).toBe("border-radius: 12%;")
    })
})

describe("ITEM_MASK_STYLES", () => {
    it("lists the four inspector options in order", () => {
        expect(ITEM_MASK_STYLES).toEqual(["none", "circle", "ellipse", "rounded"])
    })
})
