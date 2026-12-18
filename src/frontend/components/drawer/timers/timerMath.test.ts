import { describe, expect, it } from "vitest"
import type { Timer } from "../../../../types/Show"
import { formatTimerSeconds, getPpTimerSeconds, getPpTimerType, getTimerDisplay, parseTimeOfDay, secondsUntilTarget } from "./timerMath"

const at = (h: number, m: number, s = 0) => new Date(2026, 11, 18, h, m, s)

describe("parseTimeOfDay", () => {
    it("parses HH:MM and HH:MM:SS", () => {
        expect(parseTimeOfDay("10:30")).toBe(10 * 3600 + 30 * 60)
        expect(parseTimeOfDay("10:30:45")).toBe(10 * 3600 + 30 * 60 + 45)
        expect(parseTimeOfDay("00:00")).toBe(0)
    })

    it("rejects invalid values", () => {
        expect(parseTimeOfDay("")).toBeNull()
        expect(parseTimeOfDay("24:00")).toBeNull()
        expect(parseTimeOfDay("10:60")).toBeNull()
        expect(parseTimeOfDay("nope")).toBeNull()
    })
})

describe("secondsUntilTarget", () => {
    it("returns remaining seconds until the target clock time", () => {
        expect(secondsUntilTarget("10:00", at(9, 30))).toBe(1800)
        expect(secondsUntilTarget("10:00:30", at(9, 59, 30))).toBe(60)
        expect(secondsUntilTarget("10:00", at(10, 0))).toBe(0)
    })

    it("goes negative after the target has passed", () => {
        expect(secondsUntilTarget("09:00", at(9, 30))).toBe(-1800)
    })

    it("returns 0 for an invalid target", () => {
        expect(secondsUntilTarget(undefined, at(9, 0))).toBe(0)
        expect(secondsUntilTarget("bad", at(9, 0))).toBe(0)
    })
})

describe("getPpTimerType", () => {
    it("prefers explicit timerType", () => {
        expect(getPpTimerType({ type: "counter", timerType: "elapsed" })).toBe("elapsed")
        expect(getPpTimerType({ type: "clock", timerType: "countdownToTime" })).toBe("countdownToTime")
    })

    it("maps legacy timers", () => {
        expect(getPpTimerType({ type: "counter", start: 300, end: 0 })).toBe("countdown")
        expect(getPpTimerType({ type: "counter", start: 0, end: 300 })).toBe("elapsed")
        expect(getPpTimerType({ type: "clock" })).toBe("countdownToTime")
        expect(getPpTimerType({ type: "event" })).toBeNull()
    })
})

describe("getPpTimerSeconds", () => {
    it("counts down a duration when idle and uses live value when active", () => {
        const timer: Partial<Timer> = { timerType: "countdown", duration: 300 }
        expect(getPpTimerSeconds(timer, at(9, 0))).toBe(300)
        expect(getPpTimerSeconds(timer, at(9, 0), 42)).toBe(42)
    })

    it("counts down to a target clock time", () => {
        const timer: Partial<Timer> = { timerType: "countdownToTime", targetTime: "10:00" }
        expect(getPpTimerSeconds(timer, at(9, 45))).toBe(900)
        expect(getPpTimerSeconds(timer, at(9, 45), 99)).toBe(900)
    })

    it("counts up from zero for elapsed timers", () => {
        const timer: Partial<Timer> = { timerType: "elapsed" }
        expect(getPpTimerSeconds(timer, at(9, 0))).toBe(0)
        expect(getPpTimerSeconds(timer, at(9, 0), 75)).toBe(75)
    })
})

describe("formatTimerSeconds", () => {
    it("formats HH:MM:SS, MM:SS and HH:MM", () => {
        expect(formatTimerSeconds(3661, "HH:MM:SS")).toBe("01:01:01")
        expect(formatTimerSeconds(59, "HH:MM:SS")).toBe("00:00:59")
        expect(formatTimerSeconds(3661, "MM:SS")).toBe("61:01")
        expect(formatTimerSeconds(59, "MM:SS")).toBe("00:59")
        expect(formatTimerSeconds(3661, "HH:MM")).toBe("01:01")
        expect(formatTimerSeconds(59, "HH:MM")).toBe("00:00")
    })

    it("uses abs and defaults to HH:MM:SS", () => {
        expect(formatTimerSeconds(-90)).toBe("00:01:30")
        expect(formatTimerSeconds(90, undefined)).toBe("00:01:30")
    })
})

describe("getTimerDisplay", () => {
    it("clamps passed countdown to a time unless overflow is on", () => {
        const timer: Partial<Timer> = { timerType: "countdownToTime", targetTime: "09:00", format: "MM:SS" }
        expect(getTimerDisplay(timer, at(9, 30))).toBe("00:00")
        expect(getTimerDisplay({ ...timer, overflow: true }, at(9, 30))).toBe("30:00")
    })

    it("formats elapsed and countdown values with the chosen format", () => {
        expect(getTimerDisplay({ timerType: "elapsed", format: "HH:MM" }, at(9, 0), 3661)).toBe("01:01")
        expect(getTimerDisplay({ timerType: "countdown", duration: 125, format: "MM:SS" }, at(9, 0))).toBe("02:05")
    })
})
