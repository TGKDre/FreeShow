import type { Item } from "../../../../types/Show"

// Normalize an item build step. Absent, zero, negative, or non-numeric values mean "with the slide".
export function getBuildStep(item: Item | null | undefined): number {
    const value = Number(item?.build ?? 0)
    if (!Number.isFinite(value) || value <= 0) return 0
    return Math.floor(value)
}

// Highest build step among items that can actually appear. Hidden items are ignored.
export function maxBuildStep(items: Item[] | null | undefined): number {
    if (!Array.isArray(items)) return 0
    return items.reduce((max, item) => {
        if (!item || item.hidden) return max
        return Math.max(max, getBuildStep(item))
    }, 0)
}

export function isItemVisibleAtStep(item: Item | null | undefined, step: number | null | undefined): boolean {
    if (!item || item.hidden) return false
    const current = Number(step ?? 0)
    const currentStep = Number.isFinite(current) && current > 0 ? Math.floor(current) : 0
    const itemStep = getBuildStep(item)
    return itemStep === 0 || itemStep <= currentStep
}

// Items shown at a build step: build 0 items plus items built at or before the step. Hidden items stay out.
export function itemsVisibleAtStep(items: Item[] | null | undefined, step: number | null | undefined): Item[] {
    if (!Array.isArray(items)) return []
    return items.filter((item) => isItemVisibleAtStep(item, step))
}
