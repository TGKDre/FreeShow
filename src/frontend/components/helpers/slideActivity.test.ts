import { describe, expect, it } from "vitest"
import { getPlayableSlideIndexes, isSlideActive } from "./slideActivity"

describe("isSlideActive", () => {
    it("treats slides without the flag as active so existing shows keep playing", () => {
        expect(isSlideActive(undefined)).toBe(true)
        expect(isSlideActive(null)).toBe(true)
        expect(isSlideActive({})).toBe(true)
        expect(isSlideActive({ disabled: false })).toBe(true)
    })

    it("only treats disabled === true as inactive", () => {
        expect(isSlideActive({ disabled: true })).toBe(false)
    })
})

describe("getPlayableSlideIndexes", () => {
    it("returns every index when no slide is disabled", () => {
        expect(getPlayableSlideIndexes([{}, {}, {}])).toEqual([0, 1, 2])
    })

    it("skips disabled slides in order", () => {
        const slides = [{}, { disabled: true }, {}, { disabled: false }, { disabled: true }]
        expect(getPlayableSlideIndexes(slides)).toEqual([0, 2, 3])
    })

    it("skips the first and last slide when they are disabled", () => {
        expect(getPlayableSlideIndexes([{ disabled: true }, {}, { disabled: true }])).toEqual([1])
    })

    it("returns an empty list when every slide is disabled, so edges cannot crash", () => {
        expect(getPlayableSlideIndexes([{ disabled: true }, { disabled: true }])).toEqual([])
        expect(getPlayableSlideIndexes([])).toEqual([])
    })
})
