<script lang="ts">
    import { onMount } from "svelte"
    import { Main } from "../../../../types/IPC/Main"
    import { requestMain } from "../../../IPC/main"
    import { actions, timecode } from "../../../stores"
    import T from "../../helpers/T.svelte"
    import InputRow from "../../input/InputRow.svelte"
    import Title from "../../input/Title.svelte"
    import MaterialDropdown from "../../inputs/MaterialDropdown.svelte"
    import MaterialToggleSwitch from "../../inputs/MaterialToggleSwitch.svelte"

    let midiInputs: { name: string }[] = []
    let midiOutputs: { name: string }[] = []

    onMount(() => {
        requestMain(Main.GET_MIDI_INPUTS, undefined, (data) => {
            midiInputs = data || []
        })
        requestMain(Main.GET_MIDI_OUTPUTS, undefined, (data) => {
            midiOutputs = data || []
        })
    })

    $: inputOptions = midiInputs.map((device) => ({ label: device.name, value: device.name }))
    $: outputOptions = midiOutputs.map((device) => ({ label: device.name, value: device.name }))

    $: midiActions = Object.entries($actions)
        .filter(([, action]) => !!action.midi)
        .map(([id, action]) => ({ id, name: action.name || id, input: action.midi?.input || "", enabled: action.enabled !== false }))

    function updateTimecode(key: "midiInput" | "midiOutput", value: string) {
        timecode.update((a) => {
            a[key] = value
            return a
        })
    }

    function toggleAction(id: string, value: boolean) {
        actions.update((a) => {
            if (a[id]) a[id].enabled = value
            return a
        })
    }
</script>

<Title label="pp.midi_devices" icon="keyboard" />

<InputRow>
    <div class="device-list">
        <p class="device-title"><T id="pp.midi_inputs" /></p>
        {#each midiInputs as device}
            <p>{device.name}</p>
        {:else}
            <p class="empty"><T id="pp.no_midi_devices" /></p>
        {/each}
    </div>
    <div class="device-list">
        <p class="device-title"><T id="pp.midi_outputs" /></p>
        {#each midiOutputs as device}
            <p>{device.name}</p>
        {:else}
            <p class="empty"><T id="pp.no_midi_devices" /></p>
        {/each}
    </div>
</InputRow>

<Title label="pp.midi_timecode" icon="timer" />

<MaterialDropdown label="midi.input" value={$timecode.midiInput || ""} options={inputOptions} on:change={(e) => updateTimecode("midiInput", e.detail)} allowEmpty />
<MaterialDropdown label="midi.output" value={$timecode.midiOutput || ""} options={outputOptions} on:change={(e) => updateTimecode("midiOutput", e.detail)} allowEmpty />

<Title label="pp.midi_actions" icon="actions" />

{#each midiActions as action (action.id)}
    <InputRow>
        <p style="flex: 1;">{action.name}</p>
        {#if action.input}
            <p style="opacity: 0.5;">{action.input}</p>
        {/if}
        <MaterialToggleSwitch label="" checked={action.enabled} defaultValue={true} on:change={(e) => toggleAction(action.id, e.detail)} />
    </InputRow>
{:else}
    <p style="opacity: 0.5;"><T id="pp.no_midi_actions" /></p>
{/each}

<style>
    .device-list {
        flex: 1;
        min-width: 0;
    }
    .device-list p {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }
    .device-title {
        font-weight: bold;
        margin-bottom: 5px;
    }
    .empty {
        opacity: 0.5;
    }
</style>
