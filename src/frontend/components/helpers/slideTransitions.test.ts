import { describe, expect, it } from "vitest"
import type { Transition } from "../../../../types/Show"
import { DEFAULT_MEDIA_TRANSITION, DEFAULT_TEXT_TRANSITION, SLIDE_TRANSITION_TYPES, createSlideTransition, isTransitionType, normalizeTransition, updateSlideTransition } from "./slideTransitions"

describe("slide transition helpers", () => {
    it("recognises every TransitionType value and rejects others", () => {
        for (const type of SLIDE_TRANSITION_TYPES) expect(isTransitionType(type)).toBe(true)
        expect(isTransitionType("wipe")).toBe(false)
        expect(isTransitionType(undefined)).toBe(false)
        expect(isTransitionType(3)).toBe(false)
    })

    it("creates defaults matching the global popup", () => {
        expect(createSlideTransition("text")).toMatchObject(DEFAULT_TEXT_TRANSITION)
        expect(createSlideTransition("media")).toMatchObject(DEFAULT_MEDIA_TRANSITION)
        expect(createSlideTransition("text", "slide", 900)).toMatchObject({ type: "slide", duration: 900, easing: "sine" })
    })

    it("normalizes invalid fields from the fallback and keeps extra fields", () => {
        const input: Partial<Transition> = { type: "wipe" as any, duration: Number.NaN, easing: "  ", custom: { direction: "top_bottom" }, fadeInOffset: 40 }
        const result = normalizeTransition(input, DEFAULT_TEXT_TRANSITION)
        expect(result).toMatchObject({ type: "fade", duration: 500, easing: "sine", custom: { direction: "top_bottom" }, fadeInOffset: 40 })
    })

    it("keeps zero duration and valid easing", () => {
        expect(normalizeTransition({ type: "none", duration: 0, easing: "linear" }, DEFAULT_TEXT_TRANSITION)).toMatchObject({ type: "none", duration: 0, easing: "linear" })
    })

    it("updates a transition without mutating the current value", () => {
        const current: Transition = { type: "fade", duration: 500, easing: "sine", custom: { direction: "top_bottom" } }
        const next = updateSlideTransition(current, { duration: 750 }, "text")
        expect(next).toMatchObject({ type: "fade", duration: 750, easing: "sine", custom: { direction: "top_bottom" } })
        expect(current.duration).toBe(500)
    })

    it("builds a valid transition when patching a missing or partial value", () => {
        expect(updateSlideTransition(undefined, { duration: 1200 }, "media")).toMatchObject({ type: "fade", duration: 1200, easing: "sine" })
        expect(updateSlideTransition({ duration: 300 } as Transition, { type: "blur" }, "media")).toMatchObject({ type: "blur", duration: 300, easing: "sine" })
    })
})
