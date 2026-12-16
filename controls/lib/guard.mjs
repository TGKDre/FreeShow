// Guard rules borrowed from Churchfront's "tools don't guess" pattern.
// Pure functions only: no socket, no fs, no electron. Every rule here exists
// so an AI-driven control call can never silently do the wrong thing.

// Actions that change what the room or the stream does, delete content, or
// reach outward. These require an explicit `confirm: true` on the call.
// Read-only gets and plain slide navigation are NOT in this set.
export const DESTRUCTIVE_ACTIONS = new Set([
    "clear_all",
    "clear_scene",
    "clear_audio",
    "clear_overlays",
    "delete_show",
    "delete_project",
    "remove_project_item",
    "start_rtmp_stream",
    "start_webrtc_stream",
    "stop_rtmp_stream",
    "stop_webrtc_stream",
    "start_audio_stream",
    "start_output_recording",
    "stop_output_recording",
    "start_timeline",
    "close",
    "toggle_icecast"
])

// Require a real boolean where a boolean decides something. "true", 1, "yes"
// or an omitted value are all rejected: an ambiguous truthy value is exactly
// the class of mistake the guard exists to catch.
export function requireExplicitBoolean(value, name = "value") {
    if (value === true || value === false) return value
    throw new Error(`${name} must be the boolean true or false (got ${JSON.stringify(value)})`)
}

// Resolve a name to exactly one entry. Zero matches and more than one match
// both throw instead of guessing or taking the first. `getName` extracts the
// comparable field; matching is case-insensitive trim so a stray space does
// not cause a false miss, but it never does partial/fuzzy matching.
export function uniqueMatch(list, name, getName = (x) => x?.name) {
    if (!name || typeof name !== "string") throw new Error("name is required")
    const target = name.trim().toLowerCase()
    const hits = (Array.isArray(list) ? list : []).filter((item) => String(getName(item) ?? "").trim().toLowerCase() === target)
    if (hits.length === 1) return hits[0]
    if (hits.length === 0) throw new Error(`no item named "${name}"`)
    throw new Error(`"${name}" matches ${hits.length} items; refusing to guess`)
}

// Does this action need an explicit confirm before it runs?
export function needsConfirmation(action) {
    return DESTRUCTIVE_ACTIONS.has(action)
}

// Throw if the action is destructive and the caller did not pass confirm: true.
export function assertConfirmed(action, confirm) {
    if (!needsConfirmation(action)) return
    if (confirm !== true) throw new Error(`"${action}" is destructive; pass confirm: true to run it`)
}

// Validate the shape of a ProPresenter-compatible slide index (1-based in the
// public API) and return the zero-based index FreeShow's API expects.
export function toZeroBasedIndex(input) {
    const n = Number(input)
    if (!Number.isInteger(n) || n < 1) throw new Error(`slide index must be a positive integer (got ${JSON.stringify(input)})`)
    return n - 1
}
