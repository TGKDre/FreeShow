#!/usr/bin/env node
// Follow ProPresenter: mirror the live ProPresenter slide onto Grace City
// Presenter. Read-only against ProPresenter (it never writes to ProPresenter),
// so it is safe to run beside the real church ProPresenter during cutover.
//
// v1 matches on presentation NAME and mirrors the slide index. If ProPresenter
// is showing a presentation with no same-named FreeShow show, it does nothing
// and logs why. Text-level matching is a later refinement.
//
// Usage: node controls/follow.mjs [--pp http://10.1.10.223:1025] [--interval 2000]

import { createClient } from "./lib/client.mjs"

const args = process.argv.slice(2)
function arg(name, def) {
    const i = args.indexOf(`--${name}`)
    return i > -1 ? args[i + 1] : def
}
const PP = arg("pp", process.env.PP_URL || "http://10.1.10.223:1025")
const INTERVAL = Number(arg("interval", process.env.FOLLOW_INTERVAL || 2000))

function readPPActive(data) {
    // Accept the shapes seen across ProPresenter builds.
    const presentation = data?.presentation || null
    const name = presentation?.name || presentation?.id_name || ""
    const index = presentation?.currentSlideIndex ?? presentation?.slide_index ?? data?.slide_index ?? data?.slide?.index
    return { name, index: index === undefined ? null : index }
}

async function main() {
    const client = createClient()
    await client.connect()
    console.log(`Following ${PP} every ${INTERVAL}ms. Ctrl+C to stop.`)

    let lastIndex = null
    let lastShow = null
    for (;;) {
        try {
            const res = await fetch(`${PP}/v1/presentation/active`)
            if (res.ok) {
                const pp = readPPActive(await res.json())
                if (pp.name && pp.index != null) {
                    // Only act on a real change to avoid fighting the operator.
                    if (pp.name !== lastShow || pp.index !== lastIndex) {
                        lastShow = pp.name
                        lastIndex = pp.index
                        const shows = await client.call("get_shows", {})
                        const match = Object.entries(shows || {}).find(([, s]) => (s?.name || "").trim().toLowerCase() === pp.name.trim().toLowerCase())
                        if (match) {
                            const [showId] = match
                            await client.call("start_show", { id: showId }).catch(() => {})
                            await client.call("index_select_slide", { index: pp.index })
                            console.log(`mirror -> ${pp.name} #${pp.index}`)
                        } else {
                            console.log(`no FreeShow show named "${pp.name}", not mirroring`)
                        }
                    }
                }
            }
        } catch (err) {
            console.error("follow tick failed:", err?.message || err)
        }
        await new Promise((r) => setTimeout(r, INTERVAL))
    }
}

main()
