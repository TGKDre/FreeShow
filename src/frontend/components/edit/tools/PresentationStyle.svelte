<script lang="ts">
    import type { Show } from "../../../../types/Show"
    import { activeShow, showsCache } from "../../../stores"
    import { translateText } from "../../../utils/language"
    import { history } from "../../helpers/history"
    import InputRow from "../../input/InputRow.svelte"
    import MaterialTextInput from "../../inputs/MaterialTextInput.svelte"

    type PresentationField = "songTitle" | "songAuthor" | "songCredits" | "songPublisher" | "songCopyrightYear" | "ccliNumber" | "musicKey"

    // ProPresenter Presentation song metadata: CCLI message fields plus music_key.
    // Read directly from the optional Show fields, so older shows show empty values.
    $: show = ($activeShow?.id ? $showsCache[$activeShow.id] : null) as Show | null

    $: fields = {
        songTitle: show?.songTitle || "",
        songAuthor: show?.songAuthor || "",
        songCredits: show?.songCredits || "",
        songPublisher: show?.songPublisher || "",
        songCopyrightYear: show?.songCopyrightYear || "",
        ccliNumber: show?.ccliNumber || "",
        musicKey: show?.musicKey || ""
    }

    const inputs: { key: PresentationField; label: string; placeholder?: string }[] = [
        { key: "songTitle", label: "pp.song_title" },
        { key: "songAuthor", label: "pp.song_author" },
        { key: "songCredits", label: "pp.song_credits" },
        { key: "songPublisher", label: "pp.song_publisher" },
        { key: "songCopyrightYear", label: "pp.song_copyright_year", placeholder: "2026" },
        { key: "ccliNumber", label: "pp.ccli_song_number", placeholder: "1234567" },
        { key: "musicKey", label: "pp.music_key", placeholder: "G" }
    ]

    function updatePresentationField(key: PresentationField, value: string) {
        if (!$activeShow?.id || !$showsCache[$activeShow.id]) return

        history({
            id: "UPDATE",
            newData: { key, data: value },
            oldData: { id: $activeShow.id },
            location: { page: "edit", id: "show_key" }
        })
    }
</script>

<div class="tools">
    <div class="presentationProperties">
        {#each inputs as input (input.key)}
            <InputRow>
                <MaterialTextInput
                    label={input.label}
                    placeholder={input.placeholder || translateText(input.label)}
                    value={fields[input.key]}
                    disabled={!$activeShow?.id}
                    on:change={(e) => updatePresentationField(input.key, e.detail)}
                />
            </InputRow>
        {/each}
    </div>
</div>

<style>
    .tools {
        padding: 8px 5px;

        display: flex;
        flex-direction: column;
        gap: 5px;
    }

    .presentationProperties {
        display: flex;
        flex-direction: column;
        gap: 2px;
    }
</style>
