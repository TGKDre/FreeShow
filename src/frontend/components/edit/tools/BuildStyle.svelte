<script lang="ts">
    import type { Item } from "../../../../types/Show"
    import { activeEdit, activeShow, showsCache } from "../../../stores"
    import { translateText } from "../../../utils/language"
    import { history } from "../../helpers/history"
    import { maxBuildStep } from "../../helpers/itemBuilds"
    import { getLayoutRef } from "../../helpers/show"
    import { _show } from "../../helpers/shows"
    import InputRow from "../../input/InputRow.svelte"
    import MaterialDropdown from "../../inputs/MaterialDropdown.svelte"
    import MaterialNumberInput from "../../inputs/MaterialNumberInput.svelte"
    import { getItemText } from "../scripts/textStyle"

    $: slideIndex = $activeEdit.slide
    $: slideId = slideIndex !== null && slideIndex !== undefined ? getLayoutRef()[slideIndex]?.id : ""
    $: editSlide = $showsCache && slideId ? _show().slides([slideId]).get()[0] || null : null
    $: items = editSlide?.items || []
    $: maxStep = maxBuildStep(items)
    $: maxSelectableStep = Math.max(items.length, maxStep, 1)

    $: buildTypeOptions = [
        { value: "appear", label: translateText("pp.build_type_appear") },
        { value: "fade", label: translateText("pp.build_type_fade") }
    ]

    function itemLabel(item: Item): string {
        const type = translateText("items." + (item.type || "text"))
        const text = getItemText(item).replace(/\s+/g, " ").trim().slice(0, 24)
        return text ? `${type}: ${text}` : type
    }

    function updateItemProp(index: number, key: "build" | "buildType", value: number | string) {
        if (!editSlide || !slideId || !$activeShow?.id) return
        if (!editSlide.items?.[index]) return

        let normalized: number | string = value
        if (key === "build") {
            const parsed = Number(value)
            normalized = Number.isFinite(parsed) ? Math.max(0, Math.floor(parsed)) : 0
        } else {
            normalized = value === "fade" ? "fade" : "appear"
        }

        history({
            id: "setItems",
            newData: { style: { key, values: [normalized] } },
            location: { page: "edit", show: $activeShow!, slide: slideId, items: [index] }
        })
    }
</script>

<div class="tools">
    <div class="summary">
        <p>{translateText("pp.build_max_step")}: {maxStep}</p>
        <p class="hint">{translateText("pp.build_step_hint")}</p>
    </div>

    {#if !editSlide}
        <p class="empty">{translateText("empty.slides")}</p>
    {:else if !items.length}
        <p class="empty">{translateText("empty.items")}</p>
    {:else}
        {#each items as item, index (item.id || index)}
            <div class="buildRow">
                <p class="itemLabel">#{index + 1} {itemLabel(item)}</p>
                <InputRow>
                    <MaterialNumberInput
                        label="pp.build_step"
                        value={item.build || 0}
                        min={0}
                        max={maxSelectableStep}
                        step={1}
                        disabled={!editSlide}
                        on:change={(e) => updateItemProp(index, "build", e.detail)}
                    />
                    <MaterialDropdown
                        label="pp.build_type"
                        value={item.buildType === "fade" ? "fade" : "appear"}
                        options={buildTypeOptions}
                        disabled={!editSlide}
                        on:change={(e) => updateItemProp(index, "buildType", e.detail)}
                    />
                </InputRow>
            </div>
        {/each}
    {/if}
</div>

<style>
    .tools {
        padding: 8px 5px;

        display: flex;
        flex-direction: column;
        gap: 5px;
    }

    .summary {
        display: flex;
        flex-direction: column;
        gap: 2px;
        padding: 8px 10px;
        border-bottom: 1px solid var(--primary-lighter);
    }

    .summary p {
        margin: 0;
    }

    .hint {
        opacity: 0.65;
        font-size: 0.8em;
    }

    .empty {
        opacity: 0.65;
        padding: 10px;
    }

    .buildRow {
        display: flex;
        flex-direction: column;
        gap: 2px;
        margin-bottom: 6px;
    }

    .itemLabel {
        margin: 0;
        padding: 4px 10px 0;
        font-size: 0.8em;
        opacity: 0.75;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }
</style>
