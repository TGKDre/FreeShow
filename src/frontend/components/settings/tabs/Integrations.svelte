<script lang="ts">
    import type { ContentProviderId } from "../../../../electron/contentProviders/base/types"
    import { Main } from "../../../../types/IPC/Main"
    import { requestMain, sendMain } from "../../../IPC/main"
    import { activePage, activePopup, activeShow, cloudSyncData, contentProviderData, notFound, obsData, providerConnections, projectTemplates, saved, special } from "../../../stores"
    import { translateText } from "../../../utils/language"
    import { contentProviderSync } from "../../../utils/startup"
    import { keysToID, sortByName } from "../../helpers/array"
    import Icon from "../../helpers/Icon.svelte"
    import T from "../../helpers/T.svelte"
    import InputRow from "../../input/InputRow.svelte"
    import Title from "../../input/Title.svelte"
    import MaterialButton from "../../inputs/MaterialButton.svelte"
    import MaterialDropdown from "../../inputs/MaterialDropdown.svelte"
    import MaterialNumberInput from "../../inputs/MaterialNumberInput.svelte"
    import MaterialTextInput from "../../inputs/MaterialTextInput.svelte"
    import MaterialToggleSwitch from "../../inputs/MaterialToggleSwitch.svelte"
    import Tip from "../../main/Tip.svelte"
    import { stopPcoPlanChangeWatcher } from "../../../utils/pcoPlanSync"

    $: cloudOnly = { churchApps: !!$special.churchAppsCloudOnly }
    function contentProviderConnect(providerId: ContentProviderId) {
        if (!$providerConnections[providerId] || cloudOnly[providerId]) {
            if (providerId === "churchApps") {
                special.update((a) => {
                    delete a.churchAppsCloudOnly
                    return a
                })

                if ($cloudSyncData.enabled === undefined) {
                    cloudSyncData.set({ enabled: false, id: "churchApps" })
                }
            }

            const data = providerId === "planningcenter" ? { syncFolderIds: $contentProviderData.planningcenter?.syncFolderIds || [], songOrigin: $contentProviderData.planningcenter?.songOrigin || "" } : undefined
            sendMain(Main.PROVIDER_LOAD_SERVICES, { providerId, cloudOnly: cloudOnly[providerId] || false, data })
        } else {
            if ($cloudSyncData.enabled && providerId === $cloudSyncData.id) {
                // should remain connected to cloud
                special.update((a) => {
                    a.churchAppsCloudOnly = true
                    return a
                })
                return
            }

            requestMain(Main.PROVIDER_DISCONNECT, { providerId }, (a) => {
                if (!a?.success) return
                providerConnections.update((c) => {
                    c[providerId] = false
                    return c
                })
                stopPcoPlanChangeWatcher()
            })
        }
    }

    function syncContentProvider() {
        contentProviderSync()

        activeShow.set(null)
        activePage.set("show")
        notFound.set({ show: [], bible: [] })
    }

    function updateProvider(id: ContentProviderId, key: string, value: any) {
        contentProviderData.update((a) => {
            if (!a[id]) a[id] = {}
            a[id][key] = value
            return a
        })

        saved.set(false)
    }

    $: projectTemplateOptions = [{ value: "", label: translateText("main.none") }, ...sortByName(keysToID($projectTemplates)).map(({ id, name }) => ({ value: id, label: name }))]

    $: providerOriginOptions = [
        { value: "", label: "Ask when existing show is found", data: "Ask to use online or local, if existing both places, first time" },
        { value: "local", label: "Prioritize local instance", data: "Use local if existing, download if not" },
        // currently for Planning Center only
        ...($providerConnections.planningcenter ? [{ value: "placeholder", label: "Always use local instance", data: "Creates placeholders for unmatched shows" }] : []),
        { value: "online", label: "Always use online instance", data: "Online instance will always be used" }
    ]

    // OnStage

    // OnStage team switching: instant for a team with cached tokens, one preselected browser
    // consent for a new team. The list comes from the connected user's confirmed teams.
    let onstageTeams: { id: string; name: string; current: boolean }[] = []
    let onstageTeamsRequested = false
    $: if ($providerConnections.onstage && !onstageTeamsRequested) {
        onstageTeamsRequested = true
        loadOnStageTeams()
    }
    $: if (!$providerConnections.onstage) {
        onstageTeamsRequested = false
        onstageTeams = []
    }
    async function loadOnStageTeams() {
        onstageTeams = (await requestMain(Main.ONSTAGE_GET_TEAMS)) || []
    }
    $: onstageTeamOptions = onstageTeams.map((team) => ({ value: team.id, label: team.name }))
    $: onstageCurrentTeamId = onstageTeams.find((team) => team.current)?.id || ""
    async function switchOnStageTeam(teamId: string) {
        if (!teamId || teamId === onstageCurrentTeamId) return
        const result = await requestMain(Main.ONSTAGE_SWITCH_TEAM, { teamId })
        if (result?.success) {
            syncContentProvider()
            loadOnStageTeams()
        }
    }

    // OBS Controller

    let obsWasDisabled = !$obsData.enabled

    let obsIP = $obsData.ip || "localhost"
    let obsPort = $obsData.port || 4455
    $: if (obsIP || obsPort) obsData.update((d) => ({ ...d, ip: obsIP, port: obsPort }))
</script>

<Title label="settings.integrations" icon="integrations" />

{#if !$providerConnections.planningcenter && (!$providerConnections.churchApps || cloudOnly.churchApps) && !$providerConnections.amazinglife && !$providerConnections.onstage}
    <!-- No provider connected - show connection options -->
    <InputRow>
        <MaterialButton on:click={() => contentProviderConnect("planningcenter")} style="flex: 1;" icon="login">
            <T id="settings.connect_to" replace={["Planning Center"]} />
        </MaterialButton>
    </InputRow>

    <InputRow>
        <MaterialButton on:click={() => contentProviderConnect("churchApps")} style="flex: 1;" icon="login">
            <T id="settings.connect_to" replace={["ChurchApps"]} />
        </MaterialButton>
    </InputRow>

    <InputRow>
        <MaterialButton on:click={() => contentProviderConnect("amazinglife")} style="flex: 1;" icon="login">
            <T id="settings.connect_to" replace={["APlay"]} />
        </MaterialButton>
    </InputRow>

    <InputRow>
        <MaterialButton on:click={() => contentProviderConnect("onstage")} style="flex: 1;" icon="login">
            <T id="settings.connect_to" replace={["OnStage"]} />
        </MaterialButton>
    </InputRow>
{:else if $providerConnections.planningcenter}
    <!-- Planning Center connected -->
    <Title label="Content Provider: Planning Center" icon="list" />

    <InputRow>
        <MaterialButton on:click={() => contentProviderConnect("planningcenter")} style="flex: 1;border-bottom: 2px solid var(--connected) !important;" icon="logout">
            <T id="settings.disconnect_from" replace={["Planning Center"]} />
        </MaterialButton>
        <MaterialButton icon="cloud_sync" on:click={syncContentProvider}>
            <T id="cloud.sync" />
        </MaterialButton>
        <MaterialButton on:click={() => sendMain(Main.URL, "https://planningcenter.com")} title="Planning Center" white>
            <Icon id="launch" white />
        </MaterialButton>
    </InputRow>

    <MaterialToggleSwitch label="settings.auto_sync_startup" checked={$contentProviderData.planningcenter?.autoSync !== false} on:change={(e) => updateProvider("planningcenter", "autoSync", e.detail)} />

    {#if $contentProviderData.planningcenter?.autoSync !== false}
        <InputRow>
            <!-- <MaterialPopupButton label="popup.sync_folders" value="" name="" icon="folder" popupId="sync_folders" on:click={() => activePopup.set("sync_folders")} style="flex: 1;" /> -->
            <MaterialButton icon="folder" on:click={() => activePopup.set("sync_folders")} style="flex: 1;">
                <T id="popup.sync_folders" />
            </MaterialButton>
        </InputRow>
    {/if}

    <MaterialDropdown label="Song origin" options={providerOriginOptions} value={$contentProviderData.planningcenter?.songOrigin || ""} on:change={(e) => updateProvider("planningcenter", "songOrigin", e.detail)} />
    {#if Object.keys($projectTemplates).length}
        <MaterialDropdown label="actions.project_template" options={projectTemplateOptions} value={$contentProviderData.planningcenter?.projectTemplate || ""} on:change={(e) => updateProvider("planningcenter", "projectTemplate", e.detail)} />
    {/if}
{:else if $providerConnections.churchApps && !cloudOnly.churchApps}
    <!-- ChurchApps connected -->
    <Title label="Content Provider: ChurchApps" icon="list" />

    <InputRow>
        <MaterialButton on:click={() => contentProviderConnect("churchApps")} style="flex: 1;border-bottom: 2px solid var(--connected) !important;" icon="logout">
            <T id="settings.disconnect_from" replace={["ChurchApps"]} />
        </MaterialButton>
        <MaterialButton icon="cloud_sync" on:click={syncContentProvider}>
            <T id="cloud.sync" />
        </MaterialButton>
        <MaterialButton title="<b>popup.sync_categories:</b> settings.sync_categories_tip" icon="options" on:click={() => activePopup.set("sync_categories")} />
        <MaterialButton on:click={() => sendMain(Main.URL, "https://b1.church")} title="B1.Church" white>
            <Icon id="launch" white />
        </MaterialButton>
    </InputRow>

    <MaterialDropdown label="Song origin" options={providerOriginOptions} value={$contentProviderData.churchApps?.songOrigin || ""} on:change={(e) => updateProvider("churchApps", "songOrigin", e.detail)} />

    {#if $cloudSyncData.enabled}
        <Tip type="warning" value="This is unrelated to the Cloud sync found in 'Sync'. This is for the content manager / curriculum." top={20} />
    {/if}
{:else if $providerConnections.amazinglife}
    <!-- APlay connected -->
    <Title label="Content Provider: APlay" icon="list" />

    <InputRow>
        <MaterialButton on:click={() => contentProviderConnect("amazinglife")} style="flex: 1;border-bottom: 2px solid var(--connected) !important;" icon="logout">
            <T id="settings.disconnect_from" replace={["APlay"]} />
        </MaterialButton>
        <!-- Nothing to sync yet -->
        <!-- <MaterialButton icon="cloud_sync" on:click={syncContentProvider}>
            <T id="cloud.sync" />
        </MaterialButton> -->
    </InputRow>
{:else if $providerConnections.onstage}
    <!-- OnStage connected -->
    <Title label="Content Provider: OnStage" icon="list" />

    <InputRow>
        <MaterialButton on:click={() => contentProviderConnect("onstage")} style="flex: 1;border-bottom: 2px solid var(--connected) !important;" icon="logout">
            <T id="settings.disconnect_from" replace={["OnStage"]} />
        </MaterialButton>
        <MaterialButton icon="cloud_sync" on:click={syncContentProvider}>
            <T id="cloud.sync" />
        </MaterialButton>
        <MaterialButton on:click={() => sendMain(Main.URL, "https://getonstage.app")} title="OnStage" white>
            <Icon id="launch" white />
        </MaterialButton>
    </InputRow>

    <MaterialToggleSwitch label="settings.auto_sync_startup" checked={$contentProviderData.onstage?.autoSync !== false} on:change={(e) => updateProvider("onstage", "autoSync", e.detail)} />

    {#if onstageTeams.length > 1}
        <MaterialDropdown label="Team" options={onstageTeamOptions} value={onstageCurrentTeamId} on:change={(e) => switchOnStageTeam(e.detail)} />
    {/if}

    <MaterialDropdown label="Song origin" options={providerOriginOptions} value={$contentProviderData.onstage?.songOrigin || ""} on:change={(e) => updateProvider("onstage", "songOrigin", e.detail)} />
{/if}

<!-- OBS Studio Controller -->
<Title label="OBS Studio" icon="record" />

<InputRow arrow={$obsData.enabled}>
    <MaterialToggleSwitch
        label="OBS Studio Controller"
        style="width: 100%;"
        checked={$obsData.enabled}
        defaultValue={false}
        on:change={(e) => {
            if (!e.detail) obsWasDisabled = true
            obsData.update((a) => ({ ...a, enabled: e.detail }))
        }}
    />

    <div slot="menu">
        <MaterialTextInput label="IP" value={obsIP} defaultValue="localhost" placeholder="localhost" on:change={(e) => (obsIP = e.detail)} />
        <MaterialNumberInput label="settings.port" value={obsPort} defaultValue={4455} placeholder="4455" on:change={(e) => (obsPort = e.detail)} />
    </div>
</InputRow>

{#if $obsData.enabled && obsWasDisabled}
    <Tip value="edit.position: guide_title.drawer > tabs.functions > OBS Studio" top={15} />
{/if}
