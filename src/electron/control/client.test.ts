// @ts-nocheck
import { describe, it, expect, beforeAll, afterAll } from "vitest"
import { createServer } from "http"
import { Server } from "socket.io"
import { createClient } from "../../../controls/lib/client.mjs"

// A fake REMOTE server that answers the API:<action> channel the same way the
// app's servers.ts bridge does (emit back on the same socket and channel).
let io, httpServer, url
const received = []
beforeAll(async () => {
    httpServer = createServer()
    io = new Server(httpServer)
    io.on("connection", (socket) => {
        socket.on("REMOTE", (msg) => {
            received.push(msg)
            const action = String(msg.channel || "").replace(/^API:/, "")
            const replies = {
                get_shows: { s1: { name: "Sunday Service" } },
                get_output: { slide: { id: "s1", index: 2 } },
                next_slide: { ok: true }
            }
            socket.emit("REMOTE", { id: socket.id, channel: msg.channel, data: replies[action] ?? null })
        })
    })
    await new Promise((r) => httpServer.listen(0, "127.0.0.1", r))
    url = `http://127.0.0.1:${httpServer.address().port}`
})
afterAll(async () => {
    io.close()
    await new Promise((r) => httpServer.close(r))
})

describe("control client (over the REMOTE socket surface)", () => {
    it("connects and correlates API responses by channel", async () => {
        const c = createClient({ url })
        await c.connect()
        expect(await c.call("get_shows")).toEqual({ s1: { name: "Sunday Service" } })
        expect((await c.call("get_output")).slide.index).toBe(2)
        expect(await c.call("next_slide")).toEqual({ ok: true })
        c.close()
    })

    it("refuses a destructive action without confirm and runs it with confirm", async () => {
        const c = createClient({ url })
        await c.connect()
        await expect(c.guardedCall("clear_all", {})).rejects.toThrow(/destructive/)
        // the unconfirmed call must never have reached the server
        expect(received.some((m) => m.channel === "API:clear_all")).toBe(false)
        await c.guardedCall("clear_all", {}, { confirm: true })
        expect(received.some((m) => m.channel === "API:clear_all")).toBe(true)
        c.close()
    })
})
