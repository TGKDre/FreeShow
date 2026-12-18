import { describe, expect, it } from "vitest"
import type { Item } from "../../../../types/Show"
import { filterHiddenItems } from "./itemVisibility"

const item = (overrides: Partial<Item> = {}): Item => ({ style: "", ...overrides })

describe("filterHiddenItems", () => {
    it("removes items flagged hidden and keeps the rest in order", () => {
        const items = [item({ id: "a" }), item({ id: "b", hidden: true }), item({ id: "c", hidden: false }), item({ id: "d" })]
        expect(filterHiddenItems(items).map((a) => a.id)).toEqual(["a", "c", "d"])
    })

    it("returns an empty array for missing or non-array input", () => {
        expect(filterHiddenItems(null)).toEqual([])
        expect(filterHiddenItems(undefined)).toEqual([])
        expect(filterHiddenItems(null as any)).toEqual([])
    })

    it("does not mutate the source list", () => {
        const items = [item({ id: "a", hidden: true }), item({ id: "b" })]
        filterHiddenItems(items)
        expect(items).toHaveLength(2)
    })
})
