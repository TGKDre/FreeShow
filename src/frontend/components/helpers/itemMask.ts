import type { ItemMaskStyle } from "../../../../types/Show"

// ProPresenter element mask shapes available in this fork, in inspector order.
export const ITEM_MASK_STYLES: ItemMaskStyle[] = ["none", "circle", "ellipse", "rounded"]

// True only for a mask that changes how an item is drawn.
export function isMasked(style: ItemMaskStyle | string | null | undefined): boolean {
    return style === "circle" || style === "ellipse" || style === "rounded"
}

// Pure CSS style object for an item mask. Unknown, absent, or "none" values return an empty object.
export function getMaskCss(style: ItemMaskStyle | string | null | undefined): Record<string, string> {
    if (!isMasked(style)) return {}

    if (style === "circle") return { "clip-path": "circle(50% at 50% 50%)" }
    if (style === "ellipse") return { "clip-path": "ellipse(50% 50% at 50% 50%)" }

    // rounded rectangle keeps the item box and softens every corner
    return { "border-radius": "12%" }
}

// Same mask as a CSS declaration string, ready to append to an inline style attribute.
export function getMaskStyleString(style: ItemMaskStyle | string | null | undefined): string {
    const css = getMaskCss(style)
    return Object.keys(css)
        .map((key) => `${key}: ${css[key]};`)
        .join("")
}
