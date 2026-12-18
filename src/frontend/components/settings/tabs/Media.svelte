<script lang="ts">
    import { special } from "../../../stores"
    import Title from "../../input/Title.svelte"
    import MaterialToggleSwitch from "../../inputs/MaterialToggleSwitch.svelte"

    function updateSpecial(value: any, key: string) {
        special.update((a) => {
            a[key] = value
            return a
        })
    }
</script>

<Title label="pp.media_management" icon="media" />

<MaterialToggleSwitch label="settings.auto_locate_missing_media_files" checked={$special.autoLocateMedia ?? true} defaultValue={true} on:change={(e) => updateSpecial(e.detail, "autoLocateMedia")} />

<MaterialToggleSwitch label="settings.clear_media_when_finished" checked={$special.clearMediaOnFinish ?? true} defaultValue={true} on:change={(e) => updateSpecial(e.detail, "clearMediaOnFinish")} />
