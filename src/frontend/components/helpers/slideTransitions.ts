import type { Transition, TransitionType } from "../../../../types/Show"

export const SLIDE_TRANSITION_TYPES: TransitionType[] = ["none", "fade", "blur", "spin", "scale", "slide", "crossfade", "fly"]

// translation keys for each TransitionType value
export const SLIDE_TRANSITION_TYPE_KEYS: { [key in TransitionType]: string } = {
    none: "transition.none",
    fade: "transition.fade",
    blur: "transition.blur",
    spin: "transition.spin",
    scale: "transition.scale",
    slide: "transition.slide",
    crossfade: "pp.transition_crossfade",
    fly: "pp.transition_fly"
}

// defaults match the global transition popup
export const DEFAULT_TEXT_TRANSITION: Transition = { type: "fade", duration: 500, easing: "sine" }
export const DEFAULT_MEDIA_TRANSITION: Transition = { type: "fade", duration: 800, easing: "sine" }

export function isTransitionType(value: unknown): value is TransitionType {
    return typeof value === "string" && (SLIDE_TRANSITION_TYPES as string[]).includes(value)
}

export function getDefaultSlideTransition(kind: "text" | "media"): Transition {
    const base = kind === "media" ? DEFAULT_MEDIA_TRANSITION : DEFAULT_TEXT_TRANSITION
    return { ...base, custom: {} }
}

// fill in missing or invalid type, duration, or easing from the fallback without dropping other fields
export function normalizeTransition(transition: Partial<Transition> | null | undefined, fallback: Transition): Transition {
    const source = transition || {}
    const parsedDuration = Number(source.duration)
    return {
        ...(source as Transition),
        type: isTransitionType(source.type) ? source.type : fallback.type,
        duration: Number.isFinite(parsedDuration) && parsedDuration >= 0 ? parsedDuration : fallback.duration,
        easing: typeof source.easing === "string" && source.easing.trim().length ? source.easing : fallback.easing
    }
}

export function createSlideTransition(kind: "text" | "media", type?: TransitionType, duration?: number): Transition {
    const base = getDefaultSlideTransition(kind)
    return normalizeTransition({ ...base, type: type ?? base.type, duration: duration ?? base.duration }, base)
}

export function updateSlideTransition(current: Transition | undefined, patch: Partial<Transition>, kind: "text" | "media"): Transition {
    const fallback = getDefaultSlideTransition(kind)
    return normalizeTransition({ ...(current || {}), ...patch }, fallback)
}
