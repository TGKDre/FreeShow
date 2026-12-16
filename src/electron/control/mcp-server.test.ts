// @ts-nocheck
import { describe, it, expect, beforeAll, afterAll } from "vitest"
import { spawn } from "child_process"
import { createServer } from "http"
import { fileURLToPath } from "url"
import { Server } from "socket.io"

const MCP_SCRIPT = fileURLToPath(new URL("../../../controls/mcp-server.mjs", import.meta.url))

// Fake app surface so the MCP child can run a real tool call end-to-end.
let io, httpServer, url
beforeAll(async () => {
    httpServer = createServer()
    io = new Server(httpServer)
    io.on("connection", (socket) => {
        socket.on("REMOTE", (msg) => {
            const action = String(msg.channel || "").replace(/^API:/, "")
            const data = action === "get_shows" ? { s1: { name: "Sunday" } } : null
            socket.emit("REMOTE", { id: socket.id, channel: msg.channel, data })
        })
    })
    await new Promise((r) => httpServer.listen(0, "127.0.0.1", r))
    url = `http://127.0.0.1:${httpServer.address().port}`
})
afterAll(async () => {
    io.close()
    await new Promise((r) => httpServer.close(r))
})

function startMcp() {
    const child = spawn(process.execPath, [MCP_SCRIPT], { env: { ...process.env, FS_CONTROL_URL: url } })
    let buf = ""
    const waiters = []
    child.stdout.setEncoding("utf8")
    child.stdout.on("data", (d) => {
        buf += d
        let nl
        while ((nl = buf.indexOf("\n")) !== -1) {
            const line = buf.slice(0, nl).trim()
            buf = buf.slice(nl + 1)
            if (!line) continue
            const msg = JSON.parse(line)
            const w = waiters.findIndex((x) => x.id === msg.id)
            if (w > -1) waiters.splice(w, 1)[0].resolve(msg)
        }
    })
    const rpc = (id, method, params) =>
        new Promise((resolve) => {
            waiters.push({ id, resolve })
            child.stdin.write(JSON.stringify({ jsonrpc: "2.0", id, method, params }) + "\n")
        })
    return { child, rpc }
}

describe("MCP stdio server", () => {
    let mcp
    beforeAll(() => {
        mcp = startMcp()
    })
    afterAll(() => mcp?.child?.kill())

    it("completes the initialize handshake", async () => {
        const res = await mcp.rpc(1, "initialize", { protocolVersion: "2024-11-05", capabilities: {}, clientInfo: { name: "test", version: "1" } })
        expect(res.result.serverInfo.name).toBe("grace-city-presenter")
        expect(res.result.capabilities.tools).toBeDefined()
        mcp.child.stdin.write(JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }) + "\n")
    })

    it("lists tools", async () => {
        const res = await mcp.rpc(2, "tools/list", {})
        const names = res.result.tools.map((t) => t.name)
        expect(names).toContain("get_status")
        expect(names).toContain("next_slide")
        expect(names).toContain("clear_all")
    })

    it("runs a tool call through to the app surface", async () => {
        const res = await mcp.rpc(3, "tools/call", { name: "get_shows", arguments: {} })
        expect(JSON.parse(res.result.content[0].text)).toEqual({ s1: { name: "Sunday" } })
    })

    it("refuses a destructive tool without confirm", async () => {
        const res = await mcp.rpc(4, "tools/call", { name: "clear_all", arguments: {} })
        expect(res.result.isError).toBe(true)
        expect(res.result.content[0].text).toMatch(/destructive|confirm/i)
    })
})
