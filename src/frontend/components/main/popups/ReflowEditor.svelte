<script lang="ts">
    import { activeEdit, activeShow, popupData } from "../../../stores"
    import { getPlainEditorText } from "../../show/getTextEditor"
    import { formatText } from "../../show/formatTextEditor"
    import { mergeGroups, parseBlocks, serializeBlocks, splitRows, type ReflowBlock } from "../../helpers/reflowEditor"
    import T from "../../helpers/T.svelte"
    import MaterialButton from "../../inputs/MaterialButton.svelte"

    $: showId = $popupData?.showId || $activeShow?.id || $activeEdit.showId || ""

    let blocks: ReflowBlock[] = []
    let loadedShowId = ""

    $: if (showId !== loadedShowId) {
        loadedShowId = showId
        reload()
    }

    function reload() {
        blocks = showId ? parseBlocks(getPlainEditorText(showId)) : []
    }

    function apply(next: ReflowBlock[]) {
        if (!showId) return
        const text = serializeBlocks(next)
        if (!text) return
        formatText(text, showId)
        reload()
    }

    function split(blockIndex: number, rowIndex: number) {
        apply(splitRows(blocks, blockIndex, rowIndex))
    }

    function merge(blockIndex: number) {
        apply(mergeGroups(blocks, blockIndex))
    }
</script>

{#if !blocks.length}
    <p class="empty"><T id="pp.reflow_empty" /></p>
{:else}
    <div class="reflowList">
        {#each blocks as block, blockIndex}
            <div class="slideGroup">
                <div class="groupHeader">
                    <span class="slideLabel"><T id="pp.reflow_slide" /> {blockIndex + 1}</span>
                    {#if block.header}
                        <span class="groupName">{block.header}</span>
                    {/if}

                    {#if blockIndex > 0}
                        <MaterialButton small style="margin-left: auto;" icon="merge" on:click={() => merge(blockIndex)} title="pp.reflow_merge_previous">
                            <T id="pp.reflow_merge_previous" />
                        </MaterialButton>
                    {/if}
                </div>

                {#if block.rows.length}
                    {#each block.rows as row, rowIndex}
                        <div class="row">
                            <p class="rowText">{row}</p>

                            <MaterialButton small icon="cut" disabled={rowIndex === 0} on:click={() => split(blockIndex, rowIndex)} title="pp.reflow_split_here">
                                <T id="pp.reflow_split_here" />
                            </MaterialButton>
                        </div>
                    {/each}
                {:else}
                    <p class="emptyRow"><T id="pp.reflow_no_rows" /></p>
                {/if}
            </div>
        {/each}
    </div>
{/if}

<style>
    .reflowList {
        display: flex;
        flex-direction: column;
        gap: 12px;
        max-height: 60vh;
        overflow: auto;
        padding-right: 4px;
    }

    .slideGroup {
        border: 1px solid var(--primary-lighter);
        border-radius: 6px;
        background-color: var(--primary-darkest);
        overflow: hidden;
    }

    .groupHeader {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 6px 10px;
        background-color: rgb(255 255 255 / 0.04);
        border-bottom: 1px solid var(--primary-lighter);
        font-size: 0.85em;
    }

    .slideLabel {
        font-weight: 600;
    }

    .groupName {
        opacity: 0.75;
    }

    .row {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 4px 10px;
        border-bottom: 1px solid rgb(255 255 255 / 0.05);
    }
    .row:last-child {
        border-bottom: none;
    }

    .rowText {
        flex: 1;
        margin: 0;
        white-space: pre-wrap;
        word-break: break-word;
        font-size: 0.95em;
    }

    .row :global(button),
    .groupHeader :global(button) {
        font-weight: normal;
        font-size: 0.85em;
        padding: 4px 8px;
    }

    .empty,
    .emptyRow {
        margin: 0;
        padding: 8px 10px;
        opacity: 0.7;
    }
</style>
