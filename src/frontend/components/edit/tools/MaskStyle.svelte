<script lang="ts">
    import type { Item, ItemMaskStyle } from "../../../../types/Show"
    import { activeEdit, activeShow, overlays, templates } from "../../../stores"
    import { translateText } from "../../../utils/language"
    import { clone } from "../../helpers/array"
    import { history } from "../../helpers/history"
    import { ITEM_MASK_STYLES, isMasked } from "../../helpers/itemMask"
    import { getLayoutRef } from "../../helpers/show"
    import InputRow from "../../input/InputRow.svelte"
    import MaterialDropdown from "../../inputs/MaterialDropdown.svelte"

    export let item: Item | null = null
    export let index = 0

    $: maskValue = item?.maskStyle && isMasked(item.maskStyle) ? item.maskStyle : "none"
    $: isTextItem = (item?.type || "text") === "text"
    $: maskOptions = ITEM_MASK_STYLES.map((style) => ({ value: style, label: translateText(`pp.mask_${style}`) }))

    function setMask(style: ItemMaskStyle) {
        if (!item || isTextItem) return
        // "none" clears the field so untouched items keep loading unchanged
        const value = style === "none" ? undefined : style

        if ($activeEdit.id) {
            const sourceItems = ($activeEdit.type === "overlay" ? $overlays[$activeEdit.id]?.items : $templates[$activeEdit.id]?.items) || []
            const currentItem = clone(sourceItems[index])
            if (!currentItem) return
            currentItem.maskStyle = value

            history({
                id: "UPDATE",
                oldData: { id: $activeEdit.id },
                newData: { key: "items", data: [currentItem], indexes: [index] },
                location: { page: "edit", id: $activeEdit.type + "_items", override: `${$activeEdit.id}#${index}` }
            })
            return
        }

        const slideId = getLayoutRef()[$activeEdit.slide ?? 0]?.id
        if (!slideId || !$activeShow?.id) return

        history({
            id: "setItems",
            newData: { style: { key: "maskStyle", values: [value] } },
            location: { page: "edit", show: $activeShow, slide: slideId, items: [index] }
        })
    }
</script>

<div class="mask">
    <p class="sectionLabel">{translateText("pp.mask")}</p>
    <InputRow>
        <MaterialDropdown label="pp.mask_style" value={maskValue} options={maskOptions} disabled={!item || isTextItem} on:change={(e) => setMask(e.detail)} />
    </InputRow>
</div>

<style>
    .mask {
        display: flex;
        flex-direction: column;
        gap: 2px;
        padding: 4px 5px 8px;
        border-top: 1px solid var(--primary-lighter);
    }

    .sectionLabel {
        margin: 0;
        padding: 4px 10px 0;
        font-size: 0.85em;
        opacity: 0.75;
    }
</style>
