import { get } from "svelte/store"
import { activePopup, alertUpdates, isDev, popupData, special } from "./../stores"

interface UpdateData {
    latestVersion: string
    changelog: string
    hasUpdate: boolean
}

// Grace City Presenter ships from our fork, not upstream, so the in-app "new update" notice must
// watch TGKDre/FreeShow. Upstream's releases would otherwise look like an update forever.
const RELEASES_REPO = "TGKDre/FreeShow"

export function isNewerVersion(latest: string, current: string): boolean {
    const split = (v: string) => {
        const [core, suffix = ""] = v.replace(/^v/, "").split("-")
        return { parts: core.split(".").map((n) => parseInt(n) || 0), suffix }
    }
    const a = split(latest)
    const b = split(current)
    for (let i = 0; i < 3; i++) {
        const diff = (a.parts[i] || 0) - (b.parts[i] || 0)
        if (diff !== 0) return diff > 0
    }
    if (a.suffix === b.suffix) return false
    if (!a.suffix) return true
    if (!b.suffix) return false
    return a.suffix.localeCompare(b.suffix, undefined, { numeric: true }) > 0
}

export async function getUpdateData(currentVersion: string, includeBeta: boolean): Promise<UpdateData> {
    const response = await fetch(`https://api.github.com/repos/${RELEASES_REPO}/releases`, { signal: AbortSignal.timeout(15_000) })
    const data = await response.json()

    const latestAll = data.filter((a: any) => a.draft === false)[0]
    const latestRelease = data.filter((a: any) => a.draft === false && a.prerelease === false)[0]

    const latestVersionAll = latestAll?.tag_name?.slice(1) || ""
    const latestVersionStable = latestRelease?.tag_name?.slice(1) || latestVersionAll
    const latestVersion = includeBeta ? latestVersionAll : latestVersionStable
    const changelog = includeBeta ? latestAll?.body || "" : latestRelease?.body || latestAll?.body || ""

    return {
        latestVersion,
        changelog,
        hasUpdate: !!latestVersion && isNewerVersion(latestVersion, currentVersion)
    }
}

export function checkForUpdates(currentVersion: string) {
    if (get(isDev) || get(alertUpdates) === false) return
    const includeBeta = currentVersion.includes("-beta") || get(special).betaVersionAlert

    getUpdateData(currentVersion, includeBeta)
        .then(({ latestVersion, changelog, hasUpdate }) => {
            if (get(activePopup) !== null) return
            if (!hasUpdate) return

            popupData.set({ changelog, latestVersion })
            activePopup.set("new_update")
        })
        .catch((error) => {
            console.warn(error)
        })
}
