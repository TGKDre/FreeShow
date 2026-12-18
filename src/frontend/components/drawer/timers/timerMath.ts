import type { PpTimerType, Timer, TimerDisplayFormat } from "../../../../types/Show"

export const DEFAULT_TIMER_FORMAT: TimerDisplayFormat = "HH:MM:SS"
export const TIMER_FORMATS: TimerDisplayFormat[] = ["HH:MM:SS", "MM:SS", "HH:MM"]

export function pad2(value: number): string {
    if (!Number.isFinite(value)) return "00"
    return String(Math.max(0, Math.floor(value))).padStart(2, "0")
}

// "HH:MM" or "HH:MM:SS" -> seconds since midnight, or null when invalid
export function parseTimeOfDay(value: string | undefined | null): number | null {
    if (!value) return null
    const match = String(value)
        .trim()
        .match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?/)
    if (!match) return null
    const h = Number(match[1])
    const m = Number(match[2])
    const s = match[3] === undefined ? 0 : Number(match[3])
    if (h > 23 || m > 59 || s > 59) return null
    return h * 3600 + m * 60 + s
}

// seconds remaining until the target clock time on the same day as `today` (may be negative once passed)
export function secondsUntilTarget(targetTime: string | undefined | null, today: Date): number {
    const target = parseTimeOfDay(targetTime)
    if (target === null) return 0
    const h = Math.floor(target / 3600)
    const m = Math.floor((target % 3600) / 60)
    const s = target % 60
    const targetDate = new Date(today.getFullYear(), today.getMonth(), today.getDate(), h, m, s, 0)
    return (targetDate.getTime() - today.getTime()) / 1000
}

// ProPresenter timer type for a timer; legacy fork timers map onto the closest PP type
export function getPpTimerType(timer: Partial<Timer> | undefined | null): PpTimerType | null {
    if (!timer) return null
    if (timer.timerType === "countdown" || timer.timerType === "countdownToTime" || timer.timerType === "elapsed") return timer.timerType
    if (timer.type === "clock") return "countdownToTime"
    if (timer.type === "counter") return (timer.start ?? 0) > (timer.end ?? 0) ? "countdown" : "elapsed"
    return null
}

// seconds shown for a ProPresenter type timer. `activeCurrentTime` comes from the running timer (if any).
export function getPpTimerSeconds(timer: Partial<Timer> | undefined | null, today: Date, activeCurrentTime?: number | null): number {
    if (!timer) return 0
    const type = timer.timerType
    if (type === "countdownToTime") return secondsUntilTarget(timer.targetTime || timer.time, today)
    if (typeof activeCurrentTime === "number") return activeCurrentTime
    if (type === "elapsed") return 0
    if (type === "countdown") return Number(timer.duration ?? timer.start ?? 0) || 0
    return 0
}

export function formatTimerSeconds(seconds: number, format: TimerDisplayFormat = DEFAULT_TIMER_FORMAT): string {
    const abs = Number.isFinite(seconds) ? Math.abs(seconds) : 0
    const total = Math.floor(abs)
    const h = Math.floor(total / 3600)
    const m = Math.floor((total % 3600) / 60)
    const s = total % 60

    if (format === "MM:SS") return `${pad2(Math.floor(total / 60))}:${pad2(s)}`
    if (format === "HH:MM") return `${pad2(h)}:${pad2(m)}`
    return `${pad2(h)}:${pad2(m)}:${pad2(s)}`
}

// display string for a timer at `today`, with optional live value from the active timer
export function getTimerDisplay(timer: Partial<Timer> | undefined | null, today: Date, activeCurrentTime?: number | null): string {
    if (!timer) return formatTimerSeconds(0, DEFAULT_TIMER_FORMAT)
    const format = timer.format || DEFAULT_TIMER_FORMAT
    let seconds = getPpTimerSeconds(timer, today, activeCurrentTime)
    if (seconds < 0 && !timer.overflow) seconds = 0
    return formatTimerSeconds(seconds, format)
}
