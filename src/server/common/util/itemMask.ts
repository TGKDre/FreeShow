import type { ItemMaskStyle } from "../../../types/Show"

// Server-side copy of the element mask helpers in src/frontend/components/helpers/itemMask.ts.
// The stage and remote bundles do not import frontend runtime modules.
export const ITEM_MASK_STYLES: ItemMaskStyle[] = ["none", "circle", "ellipse", "rounded"]

export function isMasked(style: ItemMaskStyle | string | null | undefined): boolean {
    return style === "circle" || style === "ellipse" || style === "rounded"
}

export function getMaskCss(style: ItemMaskStyle | string | null | undefined): Record<string, string> {
    if (!isMasked(style)) return {}

    if (style === "circle") return { "clip-path": "circle(50% at 50% 50%)" }
    if (style === "ellipse") return { "clip-path": "ellipse(50% 50% at 50% 50%)" }

    // rounded rectangle keeps the item box and softens every corner
    return { "border-radius": "12%" }
}

export function getMaskStyleString(style: ItemMaskStyle | string | null | undefined): string {
    const css = getMaskCss(style)
    return Object.keys(css)
        .map((key) => `${key}: ${css[key]};`)
        .join("")
}
