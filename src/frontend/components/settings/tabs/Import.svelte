<script lang="ts">
    import { onMount } from "svelte"
    import { Main } from "../../../../types/IPC/Main"
    import { requestMain } from "../../../IPC/main"
    import { special } from "../../../stores"
    import Title from "../../input/Title.svelte"
    import MaterialDropdown from "../../inputs/MaterialDropdown.svelte"

    let presentationApps: string[] = []

    onMount(() => {
        requestMain(Main.SLIDESHOW_GET_APPS, undefined, (data) => {
            presentationApps = data || []
        })
    })

    $: appOptions = (presentationApps.length ? presentationApps : ["PowerPoint"]).map((id) => ({ label: id, value: id }))

    function updatePresentationApp(value: string) {
        special.update((a) => {
            a.presentationApp = value
            return a
        })
    }
</script>

<Title label="pp.import" icon="import" />

<MaterialDropdown label="pp.presentation_app" value={$special.presentationApp || "PowerPoint"} options={appOptions} on:change={(e) => updatePresentationApp(e.detail)} />
