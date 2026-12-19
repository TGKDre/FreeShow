// Pure ProPresenter parity field mappers shared by the converter and its unit tests.
// Every function takes only decoded proto shapes so no Svelte stores are pulled in.

import type { Transition, TransitionType } from "../../types/Show"

export type ProBuildProps = { build?: number; buildType?: "appear" | "fade" }

function uuidValue(value: any): string {
    if (value == null) return ""
    if (typeof value === "string") return value
    if (typeof value === "object") return String(value.string ?? value.uuid ?? "")
    return String(value)
}

// Slide.Element.Build.Start: 0 on click (also the proto3 default), 1 with previous,
// 2 after previous, 3 with slide. Absent buildIn means the element is shown with the slide.
function buildStartKind(start: any): "withSlide" | "withPrevious" | "afterPrevious" | "onClick" {
    if (typeof start === "string") {
        const name = start.toUpperCase()
        if (name.includes("WITH_SLIDE")) return "withSlide"
        if (name.includes("WITH_PREVIOUS")) return "withPrevious"
        if (name.includes("AFTER_PREVIOUS")) return "afterPrevious"
        return "onClick"
    }
    const value = Number(start)
    if (value === 3) return "withSlide"
    if (value === 1) return "withPrevious"
    if (value === 2) return "afterPrevious"
    return "onClick"
}

function buildTypeFor(transition: any): "appear" | "fade" {
    const effect = transition?.effect
    const hasEffect = !!(effect && (effect.name || effect.renderId || effect.category || effect.behaviorDescription))
    const duration = Number(transition?.duration)
    return hasEffect || (Number.isFinite(duration) && duration > 0) ? "fade" : "appear"
}

// Elements with no buildIn (or START_WITH_SLIDE) stay visible with the slide (no build step).
// Built elements follow Slide.elementBuildOrder, falling back to element array order. Elements
// that start with the previous build share its step; other starts open the next step, so steps
// are consecutive 1..n and preserve relative build order.
export function getElementBuildProps(elements: any[], order?: any[]): Map<number, ProBuildProps> {
    const props = new Map<number, ProBuildProps>()
    if (!Array.isArray(elements) || !elements.length) return props

    const orderList = Array.isArray(order) ? order : []
    const rank = new Map<string, number>()
    orderList.forEach((entry, index) => {
        const id = uuidValue(entry)
        if (id && !rank.has(id)) rank.set(id, index)
    })

    const indices = elements
        .map((_, index) => index)
        .sort((a, b) => {
            const ua = uuidValue(elements[a]?.element?.uuid)
            const ub = uuidValue(elements[b]?.element?.uuid)
            const ra = rank.has(ua) ? (rank.get(ua) as number) : orderList.length + a
            const rb = rank.has(ub) ? (rank.get(ub) as number) : orderList.length + b
            return ra - rb || a - b
        })

    let currentStep = 0
    for (const index of indices) {
        const entry = elements[index]
        const buildIn = entry?.buildIn
        if (!buildIn) continue

        const start = buildStartKind(buildIn.start)
        if (start === "withSlide") continue

        const buildType = buildTypeFor(buildIn.transition)
        if (start === "withPrevious" && currentStep > 0) {
            props.set(index, { build: currentStep, buildType })
            continue
        }

        currentStep += 1
        props.set(index, { build: currentStep, buildType })
    }

    return props
}

function transitionTypeFor(text: string): TransitionType {
    const value = text.toLowerCase()
    if (!value) return "fade"
    if (/cross[ _-]?fade/.test(value)) return "crossfade"
    if (/blur/.test(value)) return "blur"
    if (/fly/.test(value)) return "fly"
    if (/spin|rotat|twirl/.test(value)) return "spin"
    if (/zoom|scale|grow|shrink/.test(value)) return "scale"
    if (/slide|push|wipe|sweep|move|scroll|pan/.test(value)) return "slide"
    if (/\bnone\b|instant|\bcut\b/.test(value)) return "none"
    return "fade"
}

// ProPresenter Transition { duration (seconds), effect { name, renderId, ... } } to the fork's
// Transition { type, duration (ms), easing }. Effect names drive the type; no effect and no
// duration means the slide has no custom transition.
export function mapProTransition(transition: any, fallbackDuration = 500): Transition | undefined {
    if (!transition || typeof transition !== "object") return undefined

    const effect = transition.effect && typeof transition.effect === "object" ? transition.effect : {}
    const label = [effect.renderId, effect.name, effect.behaviorDescription, effect.category].filter(Boolean).join(" ")
    const durationSec = Number(transition.duration)
    const hasDuration = Number.isFinite(durationSec) && durationSec > 0
    if (!label && !hasDuration) return undefined

    const type = transitionTypeFor(label)
    const duration = type === "none" ? 0 : hasDuration ? Math.round(durationSec * 1000) : fallbackDuration
    return { type, duration, easing: "sine" }
}

function keyCodeLabel(code: any): string {
    if (typeof code === "string") {
        const name = code.toUpperCase()
        const keypad = name.match(/KEY_CODE_ANSI_KEYPAD_(\d)$/)
        if (keypad) return keypad[1]
        const fn = name.match(/KEY_CODE_F(\d{1,2})$/)
        if (fn) {
            const number = Number(fn[1])
            if (number >= 1 && number <= 24) return `F${number}`
        }
        const ansi = name.match(/KEY_CODE_ANSI_([A-Z0-9])$/)
        if (ansi) return ansi[1]
        return ""
    }

    const value = Number(code)
    if (!Number.isFinite(value)) return ""
    if (value >= 1 && value <= 26) return String.fromCharCode(64 + value)
    if (value >= 27 && value <= 36) return String(value - 27)
    if (value >= 55 && value <= 64) return String(value - 55)
    if (value >= 65 && value <= 84) return `F${value - 64}`
    return ""
}

// rv.data.HotKey { code, controlIdentifier }. The fork stores free text such as "F1" or "1".
export function mapProHotKey(hotKey: any): string {
    if (!hotKey || typeof hotKey !== "object") return ""
    return keyCodeLabel(hotKey.code)
}

// Read the slide level parity fields from a decoded Cue (cue.proto + presentationSlide.proto).
// The presentation slide transition and the media action transition are separate sources.
export function getProSlideFields(slide: any) {
    const presentation = slide?.actions?.find((a: any) => a.slide?.presentation)?.slide?.presentation
    const mediaAction = slide?.actions?.find((a: any) => a.media?.element)
    return {
        baseSlide: presentation?.baseSlide || {},
        disabled: !slide?.isEnabled,
        hotKey: mapProHotKey(slide?.hotKey),
        transition: mapProTransition(presentation?.transition, 500),
        mediaTransition: mapProTransition(mediaAction?.media?.transition, 800)
    }
}
