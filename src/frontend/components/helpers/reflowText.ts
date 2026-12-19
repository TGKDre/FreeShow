// Pure helpers for the cue list Reflow action.
// Rebuilds the plain editor text so each slide block holds at most maxLines lines,
// matching the Max lines per slide (split_lines) convention used when creating shows from text.

export function hasReflowableText(text: string, maxLines = 0) {
    if (!text || !text.trim()) return false
    const limit = Number(maxLines)
    if (!(limit > 0)) return false
    return text.split(/\n{2,}/).some((block) => getBlockLines(block).length > limit)
}

export function reflowText(text: string, maxLines: number) {
    const limit = Number(maxLines)
    if (!hasReflowableText(text, limit)) return text

    const result: string[] = []
    text.split(/\n{2,}/).forEach((block) => {
        const header = getGroupHeader(block)
        const lines = getBlockLines(block)
        for (let i = 0; i < lines.length; i += limit) {
            const chunk = lines.slice(i, i + limit)
            if (i === 0 && header) chunk.unshift(header)
            result.push(chunk.join("\n"))
        }
    })
    return result.join("\n\n")
}

function getGroupHeader(block: string) {
    const firstLine = (block.split("\n")[0] || "").trim()
    if (!firstLine || !firstLine.startsWith("[") || !firstLine.endsWith("]")) return ""
    if (/^\[#\d+/.test(firstLine)) return ""
    return firstLine
}

function getBlockLines(block: string) {
    const lines = block.split("\n").filter((line) => line.trim().length)
    const header = getGroupHeader(block)
    return header ? lines.slice(1) : lines
}
