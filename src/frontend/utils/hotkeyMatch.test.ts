import { describe, expect, it } from "vitest"
import { isEditableTarget, matchSlideHotKey, parseHotKey } from "./hotkeyMatch"

const event = (key: string, modifiers: Partial<Record<"ctrlKey" | "metaKey" | "altKey" | "shiftKey", boolean>> = {}, target: unknown = undefined) => ({
    key,
    ctrlKey: false,
    metaKey: false,
    altKey: false,
    shiftKey: false,
    ...modifiers,
    target
})

describe("parseHotKey", () => {
    it("parses function keys case-insensitively", () => {
        expect(parseHotKey("F1")).toEqual({ key: "F1", ctrl: false, alt: false, shift: false })
        expect(parseHotKey("f24")).toEqual({ key: "F24", ctrl: false, alt: false, shift: false })
    })

    it("parses digits and plain letters", () => {
        expect(parseHotKey("1")).toEqual({ key: "1", ctrl: false, alt: false, shift: false })
        expect(parseHotKey("k")).toEqual({ key: "K", ctrl: false, alt: false, shift: false })
    })

    it("parses modifier prefixes in any order", () => {
        expect(parseHotKey("Ctrl+1")).toEqual({ key: "1", ctrl: true, alt: false, shift: false })
        expect(parseHotKey("Alt+Shift+K")).toEqual({ key: "K", ctrl: false, alt: true, shift: true })
        expect(parseHotKey("shift+alt+k")).toEqual({ key: "K", ctrl: false, alt: true, shift: true })
    })

    it("rejects unparseable strings", () => {
        expect(parseHotKey("")).toBeNull()
        expect(parseHotKey("   ")).toBeNull()
        expect(parseHotKey("F25")).toBeNull()
        expect(parseHotKey("Ctrl+")).toBeNull()
        expect(parseHotKey("Super+K")).toBeNull()
        expect(parseHotKey("hello")).toBeNull()
        expect(parseHotKey(undefined)).toBeNull()
    })
})

describe("isEditableTarget", () => {
    it("recognises inputs, textareas and contenteditable elements", () => {
        expect(isEditableTarget({ tagName: "INPUT" })).toBe(true)
        expect(isEditableTarget({ tagName: "textarea" })).toBe(true)
        expect(isEditableTarget({ isContentEditable: true })).toBe(true)
        expect(isEditableTarget({ tagName: "DIV", getAttribute: (name: string) => (name === "contenteditable" ? "true" : null) })).toBe(true)
        expect(isEditableTarget({ tagName: "DIV", getAttribute: () => "false" })).toBe(false)
        expect(isEditableTarget({ tagName: "BUTTON" })).toBe(false)
        expect(isEditableTarget(null)).toBe(false)
    })
})

describe("matchSlideHotKey", () => {
    it("matches an F-key slide and ignores unrelated keys", () => {
        const slides = [{ hotKey: "F1" }, { hotKey: "F5" }, {}]
        expect(matchSlideHotKey(slides, event("F1"))).toBe(0)
        expect(matchSlideHotKey(slides, event("f5"))).toBe(1)
        expect(matchSlideHotKey(slides, event("F9"))).toBe(-1)
    })

    it("matches a digit hot key without modifiers", () => {
        const slides = [{ hotKey: "1" }, { hotKey: "2" }]
        expect(matchSlideHotKey(slides, event("1"))).toBe(0)
        expect(matchSlideHotKey(slides, event("2"))).toBe(1)
        expect(matchSlideHotKey(slides, event("3"))).toBe(-1)
    })

    it("matches plain letters case-insensitively", () => {
        const slides = [{ hotKey: "k" }]
        expect(matchSlideHotKey(slides, event("k"))).toBe(0)
        expect(matchSlideHotKey(slides, event("K"))).toBe(0)
    })

    it("matches Ctrl combos and treats Meta as Ctrl", () => {
        const slides = [{ hotKey: "Ctrl+1" }]
        expect(matchSlideHotKey(slides, event("1", { ctrlKey: true }))).toBe(0)
        expect(matchSlideHotKey(slides, event("1", { metaKey: true }))).toBe(0)
        expect(matchSlideHotKey(slides, event("1"))).toBe(-1)
    })

    it("matches multi-modifier combos in any order", () => {
        const slides = [{ hotKey: "Alt+Shift+K" }]
        expect(matchSlideHotKey(slides, event("K", { altKey: true, shiftKey: true }))).toBe(0)
        expect(matchSlideHotKey(slides, event("K", { altKey: true }))).toBe(-1)
        expect(matchSlideHotKey(slides, event("K", { shiftKey: true }))).toBe(-1)
    })

    it("reports a modifier mismatch for plain hot keys", () => {
        const slides = [{ hotKey: "1" }, { hotKey: "K" }]
        expect(matchSlideHotKey(slides, event("1", { ctrlKey: true }))).toBe(-1)
        expect(matchSlideHotKey(slides, event("1", { altKey: true }))).toBe(-1)
        expect(matchSlideHotKey(slides, event("K", { shiftKey: true }))).toBe(-1)
    })

    it("ignores events originating in an editable target", () => {
        const slides = [{ hotKey: "F1" }, { hotKey: "1" }, { hotKey: "K" }]
        expect(matchSlideHotKey(slides, event("F1", {}, { tagName: "INPUT" }))).toBe(-1)
        expect(matchSlideHotKey(slides, event("1", {}, { tagName: "TEXTAREA" }))).toBe(-1)
        expect(matchSlideHotKey(slides, event("K", {}, { isContentEditable: true }))).toBe(-1)
    })

    it("skips unparseable or missing hot keys and returns the matching index", () => {
        const slides = [{ hotKey: "" }, { hotKey: "F25" }, { hotKey: "hello" }, { hotKey: "Ctrl+Shift+X" }]
        expect(matchSlideHotKey(slides, event("X", { ctrlKey: true, shiftKey: true }))).toBe(3)
        expect(matchSlideHotKey(slides, event("F25"))).toBe(-1)
        expect(matchSlideHotKey(undefined, event("F1"))).toBe(-1)
    })

    it("never matches a disabled slide", () => {
        const slides = [{ hotKey: "F1", disabled: true }, { hotKey: "2", disabled: true }]
        expect(matchSlideHotKey(slides, event("F1"))).toBe(-1)
        expect(matchSlideHotKey(slides, event("2"))).toBe(-1)
    })

    it("falls through a disabled slide to the next matching enabled slide", () => {
        const slides = [{ hotKey: "F1", disabled: true }, { hotKey: "F1" }, { hotKey: "F1", disabled: false }]
        expect(matchSlideHotKey(slides, event("F1"))).toBe(1)
    })

    it("still matches a slide with disabled explicitly false", () => {
        const slides = [{ hotKey: "F1", disabled: false }]
        expect(matchSlideHotKey(slides, event("F1"))).toBe(0)
    })
})
