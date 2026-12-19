import { describe, expect, it } from "vitest"
import { hasReflowableText, reflowText } from "./reflowText"

describe("reflowText", () => {
    it("guards empty text and missing line limit", () => {
        expect(hasReflowableText("", 2)).toBe(false)
        expect(hasReflowableText("   \n  ", 2)).toBe(false)
        expect(hasReflowableText("a\nb\nc", 0)).toBe(false)
        expect(hasReflowableText("a\nb", 2)).toBe(false)
    })

    it("detects blocks over the line limit", () => {
        expect(hasReflowableText("a\nb\nc", 2)).toBe(true)
        expect(hasReflowableText("[Verse]\na\nb\nc", 2)).toBe(true)
    })

    it("splits blocks by max lines and keeps the group header on the first chunk", () => {
        expect(reflowText("[Verse]\na\nb\nc\nd\ne", 2)).toBe("[Verse]\na\nb\n\nc\nd\n\ne")
        expect(reflowText("a\nb\nc", 3)).toBe("a\nb\nc")
    })

    it("handles multiple blocks independently", () => {
        expect(reflowText("a\nb\nc\n\nd\ne\nf", 2)).toBe("a\nb\n\nc\n\nd\ne\n\nf")
    })
})
