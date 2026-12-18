import type { Item } from "../../../../types/Show"

// Hidden items are skipped by output/live/stage rendering.
export function filterHiddenItems(items: Item[] | null | undefined): Item[] {
    if (!Array.isArray(items)) return []
    return items.filter((item) => !item?.hidden)
}
