<script lang="ts">
    import { onDestroy } from "svelte"
    import { activePopup, activeTimers, disableDragging, labelsDisabled, timers, activeTimerTagFilter } from "../../../stores"
    import { translateText } from "../../../utils/language"
    import { getAccess } from "../../../utils/profile"
    import Icon from "../../helpers/Icon.svelte"
    import T from "../../helpers/T.svelte"
    import { clone, keysToID, sortByName } from "../../helpers/array"
    import { joinTime, secondsToTime } from "../../helpers/time"
    import FloatingInputs from "../../input/FloatingInputs.svelte"
    import Button from "../../inputs/Button.svelte"
    import MaterialButton from "../../inputs/MaterialButton.svelte"
    import Slider from "../../inputs/Slider.svelte"
    import Timer from "../../slide/views/Timer.svelte"
    import Center from "../../system/Center.svelte"
    import SelectElem from "../../system/SelectElem.svelte"
    import { getCurrentTimerValue, getTimerDynamicValue, playPauseGlobal, resetTimer } from "./timers"
    import { openDrawer } from "../../edit/scripts/edit"

    export let searchValue
    export let onlyPlaying: boolean = false

    const profile = getAccess("timers")
    const readOnly = profile.global === "read"

    // $: sortedTimers = getSortedTimers($timers)
    const typeOrder = { counter: 1, clock: 2, countdown: 1, countdownToTime: 2, elapsed: 3, event: 4, pco_live: 5 }
    function isRunnable(timer: any) {
        return timer.type === "counter" || timer.timerType === "countdown" || timer.timerType === "elapsed"
    }
    function groupKey(timer: any) {
        return timer.timerType || timer.type
    }
    $: sortedTimers = sortByName(keysToID(clone($timers)), "name", true)
        .filter((a) => (onlyPlaying ? isRunnable(a) && $activeTimers.some((at) => a.id === at.id) : true))
        .sort((a, b) => (typeOrder[groupKey(a)] || 9) - (typeOrder[groupKey(b)] || 9))
    $: filteredTimersTags = sortedTimers.filter((a) => !$activeTimerTagFilter.length || (a.tags?.length && !$activeTimerTagFilter.find((tagId) => !a.tags?.includes(tagId)))).filter((a) => !a.tags?.some((tagId) => profile[tagId] === "none"))
    $: sortedTimersWithProject = filteredTimersTags.sort((a, b) => (list.includes(a.id) && !list.includes(b.id) ? -1 : 1))
    $: filteredTimers = searchValue.length > 1 ? sortedTimersWithProject.filter((a) => a.name.toLowerCase().includes(searchValue.toLowerCase())) : sortedTimersWithProject

    // place timers in shows in project first
    let list: string[] = []
    // $: projectShows = $projects[$activeProject!]?.shows || []
    // $: if (projectShows.length || $showsCache || $timers) getList()
    // async function getList() {
    //     list = (await loadProjectTimers(projectShows)).filter((id) => $timers[id])
    // }

    let today = new Date()
    const interval = setInterval(() => (today = new Date()), 1000)
    onDestroy(() => clearInterval(interval))

    function getCurrentValue(timer: any, ref: any, _updater: any) {
        let currentTime = getCurrentTimerValue(timer, ref, today)
        // if (timer.end < timer.start) currentTime = timer.start - currentTime
        return currentTime
    }

    function adjustTimer(delta: number, ref: any, minVal: number, maxVal: number) {
        activeTimers.update((a) => {
            let index = a.findIndex((t) => (ref.showId ? ref.showId === t.showId && ref.slideId === t.slideId && ref.id === t.id : t.id === ref.id))
            if (index < 0) return a
            let current = a[index].currentTime ?? minVal
            a[index].currentTime = Math.max(minVal, Math.min(maxVal, current + delta))
            delete a[index].startTime
            return a
        })
    }

    function updateActiveTimer(e: any, ref: any, timer: any) {
        let time = Number(e.target.value)
        activeTimers.update((a) => {
            let index = a.findIndex((timer) => (ref.showId ? ref.showId === timer.showId && ref.slideId === timer.slideId && ref.id === timer.id : timer.id === ref.id))
            if (index < 0) a.push({ ...timer, ...ref, currentTime: time, paused: true })
            else {
                a[index].currentTime = time
                delete a[index].startTime
            }

            return a
        })
    }

    function openTimers() {
        if (onlyPlaying) openDrawer("timer")
    }

    function setTimerOverflow(id: string, value: boolean) {
        timers.update((a) => {
            if (!a[id]) return a
            a[id].overflow = value
            return a
        })
    }

    function onOverflowChange(e: Event, id: string) {
        const input = e.currentTarget as HTMLInputElement
        setTimerOverflow(id, input.checked)
    }

    const timerTypeNames = {
        counter: "pp.countdown_timer",
        clock: "pp.countdown_to_time",
        countdown: "pp.countdown_timer",
        countdownToTime: "pp.countdown_to_time",
        elapsed: "pp.elapsed_time",
        event: "timer.to_event",
        pco_live: "PCO Live"
    }

    function keydown(e: KeyboardEvent) {
        if (e.key === "Enter" && searchValue.length > 1 && e.target?.closest(".search")) {
            let timer = filteredTimers[0]
            if (!timer) return

            // play
            if (e.ctrlKey || e.metaKey) {
                playPauseGlobal(timer.id, timer, true)
                return
            }

            // add to project (no need)
        }
    }
</script>

<svelte:window on:keydown={keydown} on:mouseup={() => disableDragging.set(false)} />

{#if filteredTimers.length}
    <div class="timers context #timers{readOnly ? '_readonly' : ''}" style={onlyPlaying ? "" : "padding-bottom: 60px;"}>
        {#if !onlyPlaying}
            <h2 class="timers-title"><T id="pp.timers" /></h2>
        {/if}
        {#each filteredTimers as timer, i}
            {@const isReadOnly = readOnly || timer.tags?.some((tagId) => profile[tagId] === "read")}
            {@const key = groupKey(timer)}
            {@const title = key === groupKey(filteredTimers[i - 1] || {}) ? "" : key}
            {@const isActive = $activeTimers.find((a) => a.id === timer.id)}
            {@const runnable = isRunnable(timer)}
            {@const isElapsed = timer.timerType === "elapsed"}
            {@const isPlaying = !runnable || $activeTimers.find((a) => a.id === timer.id && a.paused !== true)}
            {@const startTime = timer.startDynamic !== undefined ? (getTimerDynamicValue(timer.startDynamic) ?? 0) : timer.timerType === "countdown" ? (timer.duration ?? timer.start ?? 0) : timer.timerType === "elapsed" ? 0 : timer.start || 0}
            {@const endTime = timer.endDynamic !== undefined ? (getTimerDynamicValue(timer.endDynamic) ?? 0) : timer.timerType === "countdown" || timer.timerType === "elapsed" ? 0 : timer.end || 0}
            {@const isCountdown = timer.timerType ? timer.timerType === "countdown" : startTime > endTime}

            {#if i === 0 && list.length}
                <h5><T id="remote.project" /></h5>
            {:else if title && i > 0}
                <h5>{translateText(timerTypeNames[title])}</h5>
            {/if}

            <SelectElem id="global_timer" data={timer} draggable={!onlyPlaying} selectable={!onlyPlaying}>
                <div class:outline={!onlyPlaying && isActive} class:project={list.includes(timer.id)} class={onlyPlaying ? "" : `context #global_timer${isReadOnly ? "_readonly" : ""}`} style="display: flex;flex-direction: column;justify-content: space-between;padding: 3px;">
                    <div style="display: flex;justify-content: space-between;align-items: center;">
                        <div style="display: flex;{onlyPlaying ? '' : 'width: 50%;'}">
                            <Button disabled={isReadOnly || !runnable} on:click={() => playPauseGlobal(timer.id, timer)} title={translateText(isPlaying && isActive ? "pp.pause" : "pp.start")}>
                                <Icon id={isPlaying ? "pause" : "play"} white={!isPlaying} />
                            </Button>
                            {#if !onlyPlaying}
                                <p style="align-self: center;padding: 0 5px;{onlyPlaying ? '' : 'min-width: 100px;'}" data-title={timer.name}>
                                    {#if timer.name}
                                        {timer.name}
                                    {:else}
                                        <span style="opacity: 0.5;">
                                            <T id="main.unnamed" />
                                        </span>
                                    {/if}
                                </p>
                                {#if runnable}
                                    <span class="direction" style="align-self: center;font-size: 0.75em;opacity: 0.6;white-space: nowrap;">
                                        <T id={isCountdown ? "pp.count_down" : "pp.count_up"} />
                                    </span>
                                {/if}
                            {/if}
                        </div>

                        {#if runnable && !isElapsed}
                            <Slider disabled={isReadOnly} style="background: var(--primary);align-self: center;margin: 0 10px;" on:input={(e) => updateActiveTimer(e, { id: timer.id }, timer)} on:mousedown={() => disableDragging.set(true)} value={getCurrentValue(timer, { id: timer.id }, $activeTimers)} min={Math.min(startTime, endTime)} max={Math.max(startTime, endTime)} invert={endTime < startTime} />
                        {/if}

                        <div style="display: flex;justify-content: end;flex-shrink: 0;{onlyPlaying ? '' : 'min-width: 220px;'}">
                            <span style="display: flex;align-self: center;padding: 0 5px;" role="none" on:click={openTimers}>
                                <Timer id={timer.id} {today} />
                                <!-- {getTimes(list[active].timer.start, list[active].timer.format)} -->

                                {#if runnable && endTime && endTime !== 0}
                                    <span class="end" style="opacity: 0.6;font-size: 0.8em;align-self: center;margin-left: 5px;">
                                        {joinTime(secondsToTime(endTime))}
                                    </span>
                                {/if}
                            </span>

                            {#if runnable && !isElapsed && isActive}
                                {@const currentVal = getCurrentValue(timer, { id: timer.id }, $activeTimers)}
                                {@const minVal = Math.min(startTime, endTime)}
                                {@const maxVal = Math.max(startTime, endTime)}
                                {@const delta = currentVal < 60 ? 10 : 60}

                                {#if !onlyPlaying}
                                    <Button disabled={isReadOnly || currentVal >= maxVal} on:click={() => adjustTimer(delta, { id: timer.id }, minVal, maxVal)} title={delta === 10 ? "-10 sec" : "-1 min"}>{delta === 10 ? "-10s" : "-1m"}</Button>
                                    <Button disabled={isReadOnly || currentVal <= minVal} on:click={() => adjustTimer(-delta, { id: timer.id }, minVal, maxVal)} title={delta === 10 ? "+10 sec" : "+1 min"}>{delta === 10 ? "+10s" : "+1m"}</Button>
                                {/if}
                            {/if}

                            {#if runnable && !onlyPlaying}
                                <Button on:click={() => resetTimer(timer.id)} title={translateText("pp.reset")} disabled={isReadOnly || !isActive}>
                                    <T id="pp.reset" />
                                </Button>
                            {/if}
                        </div>
                    </div>
                    {#if !onlyPlaying && runnable && !isElapsed}
                        <label class="overrun" title={translateText("pp.allows_overrun")}>
                            <input type="checkbox" checked={!!timer.overflow} disabled={isReadOnly} on:change={(e) => onOverflowChange(e, timer.id)} />
                            <span><T id="pp.allows_overrun" /></span>
                        </label>
                    {/if}
                </div>
            </SelectElem>
        {/each}
    </div>
{:else}
    <Center faded>
        <T id="empty.timers" />
    </Center>
{/if}

{#if !onlyPlaying}
    <FloatingInputs onlyOne>
        <MaterialButton disabled={readOnly} icon="add" title="new.timer" on:click={() => activePopup.set("timer")}>
            {#if !$labelsDisabled}<T id="new.timer" />{/if}
        </MaterialButton>
    </FloatingInputs>
{/if}

<style>
    .timers {
        flex: 1;
        overflow: auto;
    }
    .timers :global(.selectElem:not(.isSelected):nth-child(even)) {
        background-color: rgb(0 0 20 / 0.08);
    }

    .timers div.outline {
        outline-offset: -2px;
        outline: 2px solid var(--secondary) !important;
    }

    .timers div.project {
        background-color: var(--primary-darkest);
    }

    h5 {
        overflow: visible;
        text-align: center;
        padding: 5px;
        background-color: var(--primary-darkest);
        color: var(--text);
        font-size: 0.8em;
        text-transform: uppercase;
    }

    .timers-title {
        padding: 8px 10px 4px;
        font-size: 1em;
        font-weight: 600;
        text-align: left;
    }

    label.overrun {
        display: flex;
        align-items: center;
        gap: 5px;
        padding: 2px 5px 2px 8px;
        font-size: 0.8em;
        opacity: 0.85;
        cursor: pointer;
    }
</style>
