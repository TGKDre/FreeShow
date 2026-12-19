import { describe, expect, it } from "vitest"
import type { Item } from "../../../../types/Show"
import { getBuildStep, isItemVisibleAtStep, itemsVisibleAtStep, maxBuildStep } from "./itemBuilds"

const makeItem = (id: string, extra: Partial<Item> = {}): Item => ({ id, style: "", ...extra })

describe("getBuildStep", () => {
    it("treats absent, zero, negative, and non-numeric values as shown with the slide", () => {
        expect(getBuildStep(makeItem("a"))).toBe(0)
        expect(getBuildStep(makeItem("b", { build: 0 }))).toBe(0)
        expect(getBuildStep(makeItem("c", { build: -2 }))).toBe(0)
        expect(getBuildStep(makeItem("d", { build: Number.NaN }))).toBe(0)
        expect(getBuildStep(null)).toBe(0)
    })

    it("keeps positive whole build steps", () => {
        expect(getBuildStep(makeItem("a", { build: 1 }))).toBe(1)
        expect(getBuildStep(makeItem("b", { build: 3 }))).toBe(3)
        expect(getBuildStep(makeItem("c", { build: 2.8 }))).toBe(2)
    })
})

describe("maxBuildStep", () => {
    it("returns zero for missing or empty item lists", () => {
        expect(maxBuildStep(null)).toBe(0)
        expect(maxBuildStep(undefined)).toBe(0)
        expect(maxBuildStep([])).toBe(0)
        expect(maxBuildStep([makeItem("a"), makeItem("b", { build: 0 })])).toBe(0)
    })

    it("returns the highest step among visible items and ignores hidden ones", () => {
        const items = [makeItem("a", { build: 1 }), makeItem("b", { build: 3 }), makeItem("c", { build: 2 })]
        expect(maxBuildStep(items)).toBe(3)

        const withHidden = [makeItem("a", { build: 1 }), makeItem("b", { build: 5, hidden: true })]
        expect(maxBuildStep(withHidden)).toBe(1)
    })
})

describe("isItemVisibleAtStep", () => {
    it("shows unbuilt items at every step and hides future items", () => {
        const always = makeItem("a")
        const built = makeItem("b", { build: 2 })
        expect(isItemVisibleAtStep(always, 0)).toBe(true)
        expect(isItemVisibleAtStep(always, 2)).toBe(true)
        expect(isItemVisibleAtStep(built, 0)).toBe(false)
        expect(isItemVisibleAtStep(built, 1)).toBe(false)
        expect(isItemVisibleAtStep(built, 2)).toBe(true)
        expect(isItemVisibleAtStep(built, 5)).toBe(true)
    })

    it("never shows hidden items, even when their step has passed", () => {
        expect(isItemVisibleAtStep(makeItem("a", { hidden: true }), 3)).toBe(false)
        expect(isItemVisibleAtStep(null, 3)).toBe(false)
    })
})

describe("itemsVisibleAtStep", () => {
    const items = [
        makeItem("always", { build: 0 }),
        makeItem("first", { build: 1 }),
        makeItem("second", { build: 2 }),
        makeItem("hidden", { build: 1, hidden: true }),
        makeItem("unset")
    ]

    it("at step zero returns only hidden-free, unbuilt items", () => {
        expect(itemsVisibleAtStep(items, 0).map((a) => a.id)).toEqual(["always", "unset"])
        expect(itemsVisibleAtStep(items, undefined).map((a) => a.id)).toEqual(["always", "unset"])
        expect(itemsVisibleAtStep(items, Number.NaN).map((a) => a.id)).toEqual(["always", "unset"])
    })

    it("reveals items up to the requested step while skipping hidden and future items", () => {
        expect(itemsVisibleAtStep(items, 1).map((a) => a.id)).toEqual(["always", "first", "unset"])
        expect(itemsVisibleAtStep(items, 2).map((a) => a.id)).toEqual(["always", "first", "second", "unset"])
        expect(itemsVisibleAtStep(items, 9).map((a) => a.id)).toEqual(["always", "first", "second", "unset"])
    })

    it("returns an empty list for missing input instead of throwing", () => {
        expect(itemsVisibleAtStep(null, 2)).toEqual([])
        expect(itemsVisibleAtStep(undefined, 2)).toEqual([])
    })
})
