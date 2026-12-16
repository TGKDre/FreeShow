#!/usr/bin/env node
// MCP stdio server for Grace City Presenter (FreeShow fork).
// One process, newline-delimited JSON-RPC 2.0 over stdio, so ANY MCP client
// (Claude, Cursor, another agent) can drive the running app. It is a thin
// guarded bridge to the app's REMOTE socket.io surface via ./lib/client.mjs.
//
// Usage:  node controls/mcp-server.mjs
// Env:    FS_CONTROL_URL (default http://127.0.0.1:5510), FS_REMOTE_PASSWORD

import { createClient } from "./lib/client.mjs"
import { requireExplicitBoolean } from "./lib/guard.mjs"

const SERVER_INFO = { name: "grace-city-presenter", version: "0.1.0" }
const PROTOCOL_VERSION = "2024-11-05"

const TOOLS = [
    tool("get_status", "Current output state and the on-air slide text.", {}),
    tool("get_shows", "List every show (presentation) with its id.", {}),
    tool("get_show", "Get one show by id.", { id: s("string") }, ["id"]),
    tool("next_slide", "Advance to the next slide.", {}),
    tool("previous_slide", "Go back one slide.", {}),
    tool("select_slide_index", "Go to a slide by 1-based index in the active show.", { index: { type: "integer", minimum: 1 } }, ["index"]),
    tool("select_slide_name", "Go to a slide by its exact name.", { name: s("string") }, ["name"]),
    tool("start_show", "Bring a show up by id.", { id: s("string") }, ["id"]),
    tool("clear_slide", "Clear the on-air slide.", {}),
    tool("clear_all", "Clear everything on output. Destructive: requires confirm=true.", { confirm: { type: "boolean" } }, ["confirm"]),
    tool("run_action", "Run a stored action by id.", { id: s("string") }, ["id"])
]

function s(type) {
    return { type }
}
function tool(name, description, properties, required = []) {
    return { name, description, inputSchema: { type: "object", properties, required } }
}

let client
async function getClient() {
    if (!client) {
        client = createClient()
        await client.connect()
    }
    return client
}

async function callTool(name, args = {}) {
    const c = await getClient()
    switch (name) {
        case "get_status": {
            const output = await c.call("get_output", {})
            const text = await c.call("get_output_slide_text", {})
            return { output, text }
        }
        case "get_shows":
            return c.call("get_shows", {})
        case "get_show":
            return c.call("get_show", { id: args.id })
        case "next_slide":
            return c.call("next_slide", {})
        case "previous_slide":
            return c.call("previous_slide", {})
        case "select_slide_index":
            return c.call("index_select_slide", { index: args.index })
        case "select_slide_name":
            return c.call("name_select_slide", { value: args.name })
        case "start_show":
            return c.call("start_show", { id: args.id })
        case "clear_slide":
            return c.call("clear_slide", {})
        case "clear_all": {
            requireExplicitBoolean(args.confirm, "confirm")
            if (args.confirm !== true) throw new Error('clear_all is destructive; pass confirm: true to run it')
            return c.call("clear_all", {})
        }
        case "run_action":
            return c.call("run_action", { id: args.id })
        default:
            throw new Error(`unknown tool: ${name}`)
    }
}

function send(obj) {
    process.stdout.write(JSON.stringify(obj) + "\n")
}

async function handle(msg) {
    const { id, method, params } = msg
    const isNotification = id === undefined || id === null

    if (method === "initialize") {
        return send({ jsonrpc: "2.0", id, result: { protocolVersion: PROTOCOL_VERSION, capabilities: { tools: {} }, serverInfo: SERVER_INFO } })
    }
    if (method === "notifications/initialized") return // notification, no reply
    if (method === "ping") return send({ jsonrpc: "2.0", id, result: {} })
    if (method === "tools/list") return send({ jsonrpc: "2.0", id, result: { tools: TOOLS } })
    if (method === "tools/call") {
        const name = params?.name
        const args = params?.arguments || {}
        try {
            const result = await callTool(name, args)
            return send({ jsonrpc: "2.0", id, result: { content: [{ type: "text", text: JSON.stringify(result ?? null) }] } })
        } catch (err) {
            return send({ jsonrpc: "2.0", id, result: { content: [{ type: "text", text: String(err?.message || err) }], isError: true } })
        }
    }
    if (isNotification) return
    return send({ jsonrpc: "2.0", id, error: { code: -32601, message: `method not found: ${method}` } })
}

let buffer = ""
process.stdin.setEncoding("utf8")
process.stdin.on("data", (chunk) => {
    buffer += chunk
    let nl
    while ((nl = buffer.indexOf("\n")) !== -1) {
        const line = buffer.slice(0, nl).trim()
        buffer = buffer.slice(nl + 1)
        if (!line) continue
        let msg
        try {
            msg = JSON.parse(line)
        } catch {
            continue
        }
        handle(msg).catch((err) => {
            if (msg?.id != null) send({ jsonrpc: "2.0", id: msg.id, error: { code: -32603, message: String(err?.message || err) } })
        })
    }
})
process.stdin.on("end", () => {
    client?.close()
})
