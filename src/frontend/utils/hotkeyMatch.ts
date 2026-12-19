// Pure parser and matcher for ProPresenter style slide hot keys.
// Accepted forms: "F1", "1", "K", "Ctrl+1", "Alt+Shift+K".
// Modifier prefixes may appear in any order and are case-insensitive.

export interface ParsedHotKey {
    key: string
    ctrl: boolean
    alt: boolean
    shift: boolean
}

export interface HotKeyEventLike {
    key?: string
    ctrlKey?: boolean
    metaKey?: boolean
    altKey?: boolean
    shiftKey?: boolean
    target?: unknown
}

interface SlideWithHotKey {
    hotKey?: string
    disabled?: boolean
}

function isFKey(key: string): boolean {
    return /^F([1-9]|1[0-9]|2[0-4])$/i.test(key)
}

export function parseHotKey(input: unknown): ParsedHotKey | null {
    if (typeof input !== "string") return null
    const trimmed = input.trim()
    if (!trimmed) return null

    const parts = trimmed.split("+")
    if (parts.some((part) => !part.length)) return null

    const rawKey = parts[parts.length - 1].trim()
    if (!rawKey) return null

    let ctrl = false
    let alt = false
    let shift = false

    for (let i = 0; i < parts.length - 1; i++) {
        const modifier = parts[i].trim().toLowerCase()
        if (modifier === "ctrl" || modifier === "control") ctrl = true
        else if (modifier === "alt" || modifier === "option") alt = true
        else if (modifier === "shift") shift = true
        else return null
    }

    let key: string
    if (isFKey(rawKey)) key = rawKey.toUpperCase()
    else if (/^[a-zA-Z]$/.test(rawKey)) key = rawKey.toUpperCase()
    else if (/^[0-9]$/.test(rawKey)) key = rawKey
    else if (rawKey.length === 1) key = rawKey
    else return null

    return { key, ctrl, alt, shift }
}

function matchesKey(parsedKey: string, eventKey: string): boolean {
    if (isFKey(parsedKey)) return eventKey.toUpperCase() === parsedKey
    if (/^[A-Z]$/.test(parsedKey)) return eventKey.length === 1 && eventKey.toUpperCase() === parsedKey
    return eventKey === parsedKey
}

export function matchParsedHotKey(parsed: ParsedHotKey, event: HotKeyEventLike): boolean {
    if (typeof event.key !== "string" || !event.key) return false

    const eventCtrl = !!event.ctrlKey || !!event.metaKey
    if (eventCtrl !== parsed.ctrl) return false
    if (!!event.altKey !== parsed.alt) return false
    if (!!event.shiftKey !== parsed.shift) return false

    return matchesKey(parsed.key, event.key)
}

// True when the event target is a text field or contenteditable area.
export function isEditableTarget(target: unknown): boolean {
    if (!target || typeof target !== "object") return false
    const el = target as any

    const tagName = typeof el.tagName === "string" ? el.tagName.toUpperCase() : ""
    if (tagName === "INPUT" || tagName === "TEXTAREA") return true
    if (el.isContentEditable === true) return true

    if (typeof el.getAttribute === "function") {
        const editable = el.getAttribute("contenteditable")
        if (editable !== null && editable !== "false") return true
    }

    if (typeof el.closest === "function") {
        try {
            if (el.closest('textarea, [contenteditable="true"], [contenteditable=""]')) return true
        } catch {
            // non-DOM mocks can throw; treat as not editable
        }
    }

    return false
}

export function matchSlideHotKey(slides: Array<SlideWithHotKey | null | undefined> | null | undefined, event: HotKeyEventLike | null | undefined): number {
    if (!Array.isArray(slides) || !event) return -1
    if (isEditableTarget(event.target)) return -1
    if (typeof event.key !== "string" || !event.key) return -1

    for (let i = 0; i < slides.length; i++) {
        if (slides[i]?.disabled === true) continue

        const hotKey = slides[i]?.hotKey
        if (typeof hotKey !== "string" || !hotKey.trim()) continue

        const parsed = parseHotKey(hotKey)
        if (!parsed) continue

        if (matchParsedHotKey(parsed, event)) return i
    }

    return -1
}
