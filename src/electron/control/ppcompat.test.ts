// @ts-nocheck
import { describe, it, expect, beforeAll, afterAll } from "vitest"
import { createApp } from "../../../controls/ppcompat.mjs"

const calls = []
const stub = {
    call: async (action, data) => {
        calls.push([action, data])
        if (action === "get_shows") return { s1: { name: "Sunday Service" } }
        if (action === "get_output") return { slide: { id: "s1", index: 2 } }
        if (action === "get_output_slide_text") return "Hello verse"
        return null
    }
}

let server, base
beforeAll(async () => {
    server = createApp(stub).listen(0, "127.0.0.1")
    await new Promise((r) => server.once("listening", r))
    base = `http://127.0.0.1:${server.address().port}`
})
afterAll(async () => {
    await new Promise((r) => server.close(r))
})

describe("ProPresenter-compatible surface", () => {
    it("answers /version in ProPresenter shape", async () => {
        const j = await (await fetch(`${base}/version`)).json()
        expect(j.api_version).toBe("v1")
        expect(j.name).toBe("Grace City Presenter")
    })

    it("maps shows into the library list", async () => {
        const j = await (await fetch(`${base}/v1/libraries`)).json()
        expect(j[0].uuid).toBe("s1")
    })

    it("reports the active presentation from get_output", async () => {
        const j = await (await fetch(`${base}/v1/presentation/active`)).json()
        expect(j.presentation.currentSlideIndex).toBe(2)
        expect(j.slide.text).toBe("Hello verse")
    })

    it("trigger?index= converts the 1-based index to FreeShow's 0-based", async () => {
        calls.length = 0
        const r = await fetch(`${base}/v1/presentation/s1/trigger?index=3`)
        expect(r.status).toBe(204)
        expect(calls).toContainEqual(["index_select_slide", { index: 2 }])
    })

    it("does not fake unimplemented playlist/theme writers (501)", async () => {
        const r = await fetch(`${base}/v1/playlist`, { method: "POST" })
        expect(r.status).toBe(501)
    })
})
