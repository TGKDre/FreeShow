import { describe, expect, it } from "vitest"
import { isNewerVersion } from "./checkForUpdates"

describe("isNewerVersion", () => {
    it("compares numeric parts, not string inequality", () => {
        expect(isNewerVersion("1.6.10", "1.6.10")).toBe(false)
        expect(isNewerVersion("1.6.8", "1.6.10")).toBe(false)
        expect(isNewerVersion("1.6.11", "1.6.10")).toBe(true)
        expect(isNewerVersion("1.7.0", "1.6.10")).toBe(true)
        expect(isNewerVersion("2.0.0", "1.99.99")).toBe(true)
    })

    it("treats a stable release as newer than its prerelease", () => {
        expect(isNewerVersion("1.6.8", "1.6.8-beta.5")).toBe(true)
        expect(isNewerVersion("1.6.8-beta.5", "1.6.8")).toBe(false)
        expect(isNewerVersion("1.6.8-beta.8", "1.6.8-beta.5")).toBe(true)
    })
})
