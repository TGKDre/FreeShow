// @ts-nocheck
import { describe, it, expect } from "vitest"
import { requireExplicitBoolean, uniqueMatch, needsConfirmation, assertConfirmed, toZeroBasedIndex } from "../../../controls/lib/guard.mjs"

describe("guard rules (tools don't guess)", () => {
    it("requires an explicit boolean", () => {
        expect(requireExplicitBoolean(true)).toBe(true)
        expect(requireExplicitBoolean(false)).toBe(false)
        expect(() => requireExplicitBoolean("true")).toThrow()
        expect(() => requireExplicitBoolean(1)).toThrow()
        expect(() => requireExplicitBoolean(undefined)).toThrow()
    })

    it("uniqueMatch returns the one match and refuses to guess", () => {
        const items = [{ name: "Welcome" }, { name: "Sermon" }]
        expect(uniqueMatch(items, "welcome").name).toBe("Welcome")
        expect(() => uniqueMatch(items, "missing")).toThrow(/no item/)
        expect(() => uniqueMatch([{ name: "A" }, { name: "a" }], "a")).toThrow(/refusing to guess/)
    })

    it("destructive actions require confirmation, normal ones do not", () => {
        expect(needsConfirmation("clear_all")).toBe(true)
        expect(needsConfirmation("delete_show")).toBe(true)
        expect(needsConfirmation("next_slide")).toBe(false)
        expect(() => assertConfirmed("clear_all", undefined)).toThrow(/destructive/)
        expect(() => assertConfirmed("clear_all", true)).not.toThrow()
        expect(() => assertConfirmed("next_slide", undefined)).not.toThrow()
    })

    it("converts a 1-based slide index to FreeShow's 0-based index", () => {
        expect(toZeroBasedIndex(3)).toBe(2)
        expect(toZeroBasedIndex("1")).toBe(0)
        expect(() => toZeroBasedIndex(0)).toThrow()
        expect(() => toZeroBasedIndex(1.5)).toThrow()
    })
})
