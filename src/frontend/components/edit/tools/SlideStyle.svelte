<script lang="ts">
    import type { Item, Transition } from "../../../../types/Show"
    import { activeDrawerTab, activeEdit, activePage, activeShow, showsCache, templates } from "../../../stores"
    import { translateText } from "../../../utils/language"
    import { mediaExtensions } from "../../../values/extensions"
    import { clone } from "../../helpers/array"
    import { history } from "../../helpers/history"
    import { getLayoutRef } from "../../helpers/show"
    import { _show } from "../../helpers/shows"
    import { DEFAULT_MEDIA_TRANSITION, DEFAULT_TEXT_TRANSITION, SLIDE_TRANSITION_TYPES, SLIDE_TRANSITION_TYPE_KEYS, createSlideTransition, normalizeTransition, updateSlideTransition } from "../../helpers/slideTransitions"
    import InputRow from "../../input/InputRow.svelte"
    import MaterialButton from "../../inputs/MaterialButton.svelte"
    import MaterialCheckbox from "../../inputs/MaterialCheckbox.svelte"
    import MaterialColorInput from "../../inputs/MaterialColorInput.svelte"
    import MaterialDropdown from "../../inputs/MaterialDropdown.svelte"
    import MaterialFilePicker from "../../inputs/MaterialFilePicker.svelte"
    import MaterialNumberInput from "../../inputs/MaterialNumberInput.svelte"
    import MaterialPopupButton from "../../inputs/MaterialPopupButton.svelte"
    import MaterialTextarea from "../../inputs/MaterialTextarea.svelte"
    import MaterialTextInput from "../../inputs/MaterialTextInput.svelte"
    import ItemsList from "./ItemsList.svelte"

    $: slideId = getLayoutRef()[$activeEdit.slide || 0]?.id
    $: editSlide = $showsCache && $activeEdit.slide !== null && slideId ? _show().slides([slideId]).get()[0] : null

    // $: globalGroup = _show().get("slides")[slideId]?.globalGroup || ""
    // $: groupData = $groups[globalGroup] || {}
    // $: groupTemplate = groupData.template

    let settings: { template?: string; color?: string; backgroundImage?: string } = {}

    $: if ($showsCache || editSlide) setValues()
    function setValues() {
        settings = {
            template: editSlide?.settings?.template,
            color: editSlide?.settings?.color || "",
            backgroundImage: editSlide?.settings?.backgroundImage || ""
        }
    }

    // ProPresenter Slide tab properties: Enabled (stored inverted as disabled), Label, Hot Key, Chord Chart
    $: slideProps = {
        disabled: editSlide?.disabled === true,
        label: editSlide?.label || "",
        hotKey: editSlide?.hotKey || "",
        chordChart: editSlide?.chordChart || ""
    }

    function updateSlideProp(key: "disabled" | "label" | "hotKey" | "chordChart", value: boolean | string) {
        if (!editSlide || !slideId || !$activeShow?.id) return

        history({
            id: "UPDATE",
            newData: { data: value, key: "slides", keys: [slideId], subkey: key },
            oldData: { id: $activeShow.id },
            location: { page: "edit", id: "show_key" }
        })
    }

    $: canEditSlide = !!editSlide && !!slideId && !!$activeShow?.id

    // per-slide ProPresenter transitions, stored as Transition objects on the slide
    $: textTransition = editSlide?.transition ? normalizeTransition(editSlide.transition, DEFAULT_TEXT_TRANSITION) : null
    $: mediaTransition = editSlide?.mediaTransition ? normalizeTransition(editSlide.mediaTransition, DEFAULT_MEDIA_TRANSITION) : null
    $: transitionTypeOptions = SLIDE_TRANSITION_TYPES.map((type) => ({ value: type, label: translateText(SLIDE_TRANSITION_TYPE_KEYS[type]) }))

    function updateSlideTransitionProp(key: "transition" | "mediaTransition", value: Transition | undefined) {
        if (!editSlide || !slideId || !$activeShow?.id) return

        history({
            id: "UPDATE",
            newData: { data: value, key: "slides", keys: [slideId], subkey: key },
            oldData: { id: $activeShow.id },
            location: { page: "edit", id: "show_key" }
        })
    }

    function setTransitionEnabled(key: "transition" | "mediaTransition", enabled: boolean) {
        updateSlideTransitionProp(key, enabled ? createSlideTransition(key === "mediaTransition" ? "media" : "text") : undefined)
    }

    function updateTransitionField(key: "transition" | "mediaTransition", patch: Partial<Transition>) {
        const kind = key === "mediaTransition" ? "media" : "text"
        updateSlideTransitionProp(key, updateSlideTransition(editSlide?.[key], patch, kind))
    }

    function update() {
        if (!editSlide) return

        let newData = { style: clone(settings) }

        history({
            id: "slideStyle",
            oldData: { style: editSlide?.settings },
            newData,
            location: { page: "edit", show: $activeShow!, slide: slideId }
        })
    }

    function editTemplate(id: string) {
        activeDrawerTab.set("templates")
        activeEdit.set({ type: "template", id, items: [] })
        activePage.set("edit")
    }

    $: bgImage = settings.backgroundImage
    function editBackgroundImage() {
        activeEdit.set({ type: "media", id: bgImage, items: [] })
        activePage.set("edit")
    }

    export let allSlideItems: Item[]
</script>

<div class="tools">
    <div class="slideProperties">
        <MaterialCheckbox label="pp.slide_enabled" checked={!slideProps.disabled} on:change={(e) => updateSlideProp("disabled", !e.detail)} />

        <InputRow>
            <MaterialTextInput label="pp.label" placeholder={translateText("pp.label")} value={slideProps.label} on:change={(e) => updateSlideProp("label", e.detail)} />
        </InputRow>

        <InputRow>
            <MaterialTextInput label="pp.hot_key" placeholder="F1" value={slideProps.hotKey} on:change={(e) => updateSlideProp("hotKey", e.detail)} />
        </InputRow>

        <InputRow>
            <MaterialTextarea label="pp.chord_chart" value={slideProps.chordChart} rows={4} on:change={(e) => updateSlideProp("chordChart", e.detail)} />
        </InputRow>
    </div>

    <div class="slideTransitions">
        <p class="sectionLabel">{translateText("pp.transition")}</p>

        <MaterialCheckbox label="pp.slide_transition" checked={!!textTransition} disabled={!canEditSlide} on:change={(e) => setTransitionEnabled("transition", e.detail)} />
        {#if textTransition}
            <InputRow>
                <MaterialDropdown
                    label="pp.transition_type"
                    value={textTransition.type}
                    options={transitionTypeOptions}
                    disabled={!canEditSlide}
                    on:change={(e) => updateTransitionField("transition", { type: e.detail })}
                />
                <MaterialNumberInput
                    label="pp.duration"
                    value={textTransition.duration / 1000}
                    min={0}
                    max={20}
                    step={0.1}
                    disabled={!canEditSlide}
                    on:change={(e) => updateTransitionField("transition", { duration: Number(e.detail) * 1000 })}
                />
            </InputRow>
        {/if}

        <MaterialCheckbox label="pp.media_transition" checked={!!mediaTransition} disabled={!canEditSlide} on:change={(e) => setTransitionEnabled("mediaTransition", e.detail)} />
        {#if mediaTransition}
            <InputRow>
                <MaterialDropdown
                    label="pp.transition_type"
                    value={mediaTransition.type}
                    options={transitionTypeOptions}
                    disabled={!canEditSlide}
                    on:change={(e) => updateTransitionField("mediaTransition", { type: e.detail })}
                />
                <MaterialNumberInput
                    label="pp.duration"
                    value={mediaTransition.duration / 1000}
                    min={0}
                    max={20}
                    step={0.1}
                    disabled={!canEditSlide}
                    on:change={(e) => updateTransitionField("mediaTransition", { duration: Number(e.detail) * 1000 })}
                />
            </InputRow>
        {/if}
    </div>

    <div>
        <MaterialColorInput
            label="edit.background_color"
            value={settings.color}
            on:input={(e) => {
                settings.color = e.detail
                update()
            }}
            allowGradients
            allowEmpty
            noLabel
        />

        <!-- WIP TIP about layout background image -->
        <InputRow>
            <MaterialFilePicker
                label="edit.background_media"
                value={bgImage}
                filter={{ name: "Media files", extensions: mediaExtensions }}
                on:change={(e) => {
                    settings.backgroundImage = e.detail
                    update()
                }}
                allowEmpty
            />
            {#if bgImage}
                <MaterialButton title="titlebar.edit" icon="edit" on:click={editBackgroundImage} />
            {/if}
        </InputRow>

        <InputRow>
            <!-- {#if groupTemplate && !settings.template}
                <span style="display: flex;align-items: center;padding: 0 10px;font-size: 0.8em;opacity: 0.7;"><T id="settings.overrided_value" /></span>
            {/if} -->
            <MaterialPopupButton
                label="show.slide_template"
                value={settings.template}
                name={$templates[settings.template || ""]?.name}
                popupId="select_template"
                icon="templates"
                on:change={(e) => {
                    settings.template = e.detail
                    update()
                }}
                allowEmpty
            />
            {#if settings.template && $templates[settings.template]}
                <MaterialButton title="titlebar.edit" icon="edit" on:click={() => editTemplate(settings.template || "")} />
            {/if}
        </InputRow>
    </div>

    <ItemsList bind:allSlideItems />
</div>

<style>
    .tools {
        padding: 8px 5px;

        display: flex;
        flex-direction: column;
        gap: 5px;
    }

    .slideProperties {
        display: flex;
        flex-direction: column;
        gap: 2px;
    }

    .slideTransitions {
        display: flex;
        flex-direction: column;
        gap: 4px;
        padding-top: 6px;
        border-top: 1px solid var(--primary-lighter);
    }

    .sectionLabel {
        margin: 0;
        padding: 4px 10px 0;
        font-size: 0.85em;
        opacity: 0.75;
    }
</style>
