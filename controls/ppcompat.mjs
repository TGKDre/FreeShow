// ProPresenter-compatible REST surface for Grace City Presenter.
// Borrowed idea from Churchfront Screens' "Presentation API": answer the
// endpoints our EDI push stage and ProPresenter tooling already speak, so they
// drive the fork with no changes. Read endpoints first-class; write endpoints
// that map cleanly are implemented; anything with no honest mapping answers
// 501 rather than faking a success.
//
// Loopback-only by default. Set PP_COMPAT_TOKEN to require a bearer token.

import express from "express"
import { toZeroBasedIndex } from "./lib/guard.mjs"

export function createApp(client) {
    const app = express()
    app.use(express.json())

    const auth = (req, res, next) => {
        const token = process.env.PP_COMPAT_TOKEN || ""
        if (!token) return next()
        const given = (req.headers.authorization || "").replace(/^Bearer\s+/i, "") || req.query.token
        if (given !== token) return res.status(401).json({ error: "unauthorized" })
        next()
    }
    app.use(auth)

    app.get("/version", async (_req, res) => {
        try {
            res.json({
                name: "Grace City Presenter",
                platform: process.platform === "win32" ? "win" : process.platform,
                os_version: process.getuid ? "" : process.version,
                host_description: "Grace City Presenter (FreeShow fork)",
                api_version: "v1"
            })
        } catch (err) {
            res.status(500).json({ error: String(err?.message || err) })
        }
    })

    // ProPresenter libraries are groups of presentations; FreeShow shows map to
    // presentations. We expose the show list as the library/presentation list.
    app.get("/v1/libraries", async (_req, res) => {
        try {
            const shows = await client.call("get_shows", {})
            const list = Object.entries(shows || {}).map(([uuid, s]) => ({ uuid, id: uuid, name: s?.name || "", ...s }))
            res.json(list)
        } catch (err) {
            res.status(502).json({ error: String(err?.message || err) })
        }
    })

    app.get("/v1/presentation/active", async (_req, res) => {
        try {
            const out = await client.call("get_output", {})
            const text = await client.call("get_output_slide_text", {})
            if (!out || !out.slide) return res.json({ presentation: null, slide: null })
            res.json({
                presentation: {
                    id: out.slide.id,
                    name: out.slide.name || "",
                    currentSlideIndex: out.slide.index ?? null
                },
                slide: { text: text ?? "" }
            })
        } catch (err) {
            res.status(502).json({ error: String(err?.message || err) })
        }
    })

    app.get("/v1/presentation/:id/trigger", (req, res) => triggerPresentation(client, req, res))
    app.post("/v1/presentation/:id/trigger", (req, res) => triggerPresentation(client, req, res))

    // No honest 1:1 mapping for playlist/theme/message writers yet: answer 501
    // so callers see an explicit gap instead of a fake success.
    for (const path of ["/v1/playlist", "/v1/playlist/:id", "/v1/themes", "/v1/messages"]) {
        app.all(path, (_req, res) => res.status(501).json({ error: "not implemented on Grace City Presenter yet" }))
    }

    return app
}

async function triggerPresentation(client, req, res) {
    try {
        const id = req.params.id
        const rawIndex = req.query.index ?? req.body?.index
        if (rawIndex !== undefined && rawIndex !== null && rawIndex !== "") {
            const zeroIndex = toZeroBasedIndex(rawIndex)
            // FreeShow selects within the active presentation; bring the show up first.
            await client.call("start_show", { id }).catch(() => {})
            await client.call("index_select_slide", { index: zeroIndex })
            return res.status(204).end()
        }
        await client.call("start_show", { id })
        res.status(204).end()
    } catch (err) {
        const msg = String(err?.message || err)
        res.status(/positive integer/.test(msg) ? 400 : 502).json({ error: msg })
    }
}

// Start the server when run directly.
if (import.meta.url === `file://${process.argv[1]}`) {
    const { createClient } = await import("./lib/client.mjs")
    const client = createClient()
    await client.connect()
    const port = Number(process.env.PP_COMPAT_PORT || 10705)
    const host = process.env.PP_COMPAT_HOST || "127.0.0.1"
    createApp(client).listen(port, host, () => console.log(`Grace City Presenter PP-compat on http://${host}:${port}`))
}
