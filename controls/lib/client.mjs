// Shared guarded control client for the Grace City Presenter (FreeShow) fork.
// It speaks the app's existing REMOTE socket.io surface (port 5510) using the
// same "API:<action>" channel the built-in remote uses, so it adds no new
// attack surface to the running app. All destructive actions pass through the
// guard rules in guard.mjs.

import { io } from "socket.io-client"
import { assertConfirmed } from "./guard.mjs"

export function createClient({ url = process.env.FS_CONTROL_URL || "http://127.0.0.1:5510", password = process.env.FS_REMOTE_PASSWORD || "", timeout = 10000 } = {}) {
    const socket = io(url, { transports: ["websocket"], reconnection: true, timeout })
    const pending = []
    let chain = Promise.resolve()

    socket.on("REMOTE", (msg) => {
        if (!msg || typeof msg.channel !== "string" || !msg.channel.startsWith("API:")) return
        const i = pending.findIndex((e) => e.expected === msg.channel)
        if (i === -1) return
        const [entry] = pending.splice(i, 1)
        clearTimeout(entry.timer)
        entry.resolve(msg.data)
    })

    function connect() {
        return new Promise((resolve, reject) => {
            if (socket.connected) return resolve()
            const t = setTimeout(() => reject(new Error(`could not reach ${url}`)), timeout)
            socket.once("connect", () => {
                clearTimeout(t)
                // send the remote password if one is configured (no-op when none is)
                if (password) socket.emit("REMOTE", { channel: "ACCESS", data: password })
                resolve()
            })
            socket.once("connect_error", (err) => {
                clearTimeout(t)
                reject(err)
            })
        })
    }

    // Calls are serialized so a response can be correlated by channel without
    // racing a second call to the same action.
    function call(action, data = {}, opts = {}) {
        const expected = `API:${action}`
        const run = () =>
            new Promise((resolve, reject) => {
                const entry = {
                    expected,
                    resolve,
                    reject,
                    timer: setTimeout(() => {
                        const i = pending.indexOf(entry)
                        if (i > -1) pending.splice(i, 1)
                        reject(new Error(`timeout waiting for "${action}" (is the app running and unlocked?)`))
                    }, opts.timeout ?? timeout)
                }
                pending.push(entry)
                socket.emit("REMOTE", { channel: expected, data })
            })
        const p = chain.then(run, run)
        chain = p.catch(() => {})
        return p
    }

    async function guardedCall(action, data = {}, opts = {}) {
        assertConfirmed(action, opts.confirm)
        return call(action, data, opts)
    }

    function close() {
        try {
            socket.close()
        } catch {}
    }

    return { connect, call, guardedCall, close, socket }
}

// Thin convenience wrappers over the action names verified in the fork's
// src/frontend/components/actions/api.ts.
export function makeActions(client) {
    return {
        status: async () => {
            const out = await client.call("get_output", {})
            const text = await client.call("get_output_slide_text", {})
            return { output: out, text }
        },
        shows: () => client.call("get_shows", {}),
        show: (id) => client.call("get_show", { id }),
        next: () => client.call("next_slide", {}),
        previous: () => client.call("previous_slide", {}),
        selectSlideByIndex: (index) => client.call("index_select_slide", { index }),
        selectSlideByName: (value) => client.call("name_select_slide", { value }),
        startShow: (id) => client.call("start_show", { id }),
        clearAll: (confirm) => client.guardedCall("clear_all", {}, { confirm }),
        clearSlide: () => client.call("clear_slide", {}),
        runActionById: (id) => client.call("run_action", { id })
    }
}
