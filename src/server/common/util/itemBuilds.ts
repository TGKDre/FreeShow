import type { Item } from "../../../types/Show"

// Server-side copy of the item build helpers in src/frontend/components/helpers/itemBuilds.ts.
// The stage and remote bundles do not import frontend runtime modules.
export function getBuildStep(item: Item | null | undefined): number {
    const value = Number(item?.build ?? 0)
    if (!Number.isFinite(value) || value <= 0) return 0
    return Math.floor(value)
}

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

export function itemsVisibleAtStep(items: Item[] | null | undefined, step: number | null | undefined): Item[] {
    if (!Array.isArray(items)) return []
    return items.filter((item) => isItemVisibleAtStep(item, step))
}
