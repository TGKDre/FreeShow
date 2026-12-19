import { describe, expect, it } from "vitest"
import { mergeGroups, parseBlocks, serializeBlocks, splitRows } from "./reflowEditor"

describe("reflowEditor helpers", () => {
    it("parses blocks and keeps the group header separate from rows", () => {
        const blocks = parseBlocks("[Verse]\na\nb\n\nc\n\n[Chorus]\nd")
        expect(blocks).toEqual([
            { header: "[Verse]", rows: ["a", "b"] },
            { header: "", rows: ["c"] },
            { header: "[Chorus]", rows: ["d"] }
        ])
    })

    it("treats textbox markers as rows, not group headers", () => {
        const blocks = parseBlocks("[#1]\na\nb")
        expect(blocks).toEqual([{ header: "", rows: ["[#1]", "a", "b"] }])
    })

    it("returns an empty list for blank text", () => {
        expect(parseBlocks("")).toEqual([])
        expect(parseBlocks("   \n  ")).toEqual([])
    })

    it("serializes back to editor plain text", () => {
        const text = "[Verse]\na\nb\n\nc\n\n[Chorus]\nd"
        expect(serializeBlocks(parseBlocks(text))).toBe(text)
    })

    it("splits a block at a middle row and inserts a new block after it", () => {
        const blocks = [{ header: "[Verse]", rows: ["a", "b", "c", "d"] }]
        expect(splitRows(blocks, 0, 2)).toEqual([
            { header: "[Verse]", rows: ["a", "b"] },
            { header: "", rows: ["c", "d"] }
        ])
    })

    it("splits the last row into its own block", () => {
        const blocks = [{ header: "", rows: ["a", "b"] }]
        expect(splitRows(blocks, 0, 1)).toEqual([
            { header: "", rows: ["a"] },
            { header: "", rows: ["b"] }
        ])
    })

    it("does not split at the first row or out of range", () => {
        const blocks = [{ header: "[Verse]", rows: ["a", "b"] }]
        expect(splitRows(blocks, 0, 0)).toEqual(blocks)
        expect(splitRows(blocks, 0, 2)).toEqual(blocks)
        expect(splitRows(blocks, 5, 1)).toEqual(blocks)
    })

    it("splits only the targeted block among several", () => {
        const blocks = [
            { header: "", rows: ["a"] },
            { header: "[Chorus]", rows: ["x", "y", "z"] },
            { header: "", rows: ["b"] }
        ]
        expect(splitRows(blocks, 1, 1)).toEqual([
            { header: "", rows: ["a"] },
            { header: "[Chorus]", rows: ["x"] },
            { header: "", rows: ["y", "z"] },
            { header: "", rows: ["b"] }
        ])
    })

    it("merges a group into the previous group and drops the merged group", () => {
        const blocks = [
            { header: "[Verse]", rows: ["a", "b"] },
            { header: "", rows: ["c"] }
        ]
        expect(mergeGroups(blocks, 1)).toEqual([{ header: "[Verse]", rows: ["a", "b", "c"] }])
    })

    it("keeps the current header when the previous group has none", () => {
        const blocks = [
            { header: "", rows: ["a"] },
            { header: "[Chorus]", rows: ["b"] }
        ]
        expect(mergeGroups(blocks, 1)).toEqual([{ header: "[Chorus]", rows: ["a", "b"] }])
    })

    it("does not merge the first group or out of range", () => {
        const blocks = [{ header: "[Verse]", rows: ["a"] }]
        expect(mergeGroups(blocks, 0)).toEqual(blocks)
        expect(mergeGroups(blocks, 4)).toEqual(blocks)
    })

    it("merges only the targeted group among several", () => {
        const blocks = [
            { header: "[Verse]", rows: ["a"] },
            { header: "", rows: ["b"] },
            { header: "", rows: ["c"] }
        ]
        expect(mergeGroups(blocks, 2)).toEqual([
            { header: "[Verse]", rows: ["a"] },
            { header: "", rows: ["b", "c"] }
        ])
    })

    it("split then merge restores the original blocks", () => {
        const blocks = [
            { header: "[Verse]", rows: ["a", "b"] },
            { header: "", rows: ["c", "d"] }
        ]
        const split = splitRows(blocks, 0, 1)
        expect(mergeGroups(split, 1)).toEqual(blocks)
    })
})
