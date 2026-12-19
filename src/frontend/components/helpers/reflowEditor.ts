// Pure helpers for the Reflow Editor view.
// Blocks map one-to-one to editor text blocks (slides) separated by blank lines,
// matching the plain text format consumed by formatText in formatTextEditor.ts.

export interface ReflowBlock {
    header: string
    rows: string[]
}

const GROUP_HEADER = /^\[(?!\#)[^\]]*\]$/

export function isGroupHeader(line: string) {
    return GROUP_HEADER.test((line || "").trim())
}

export function parseBlocks(text: string): ReflowBlock[] {
    if (!text || !text.trim()) return []

    return text
        .split(/\n{2,}/)
        .filter((block) => block.trim().length)
        .map((block) => {
            const lines = block.split("\n")
            const first = (lines[0] || "").trim()
            let header = ""
            if (isGroupHeader(first)) {
                header = first
                lines.shift()
            }
            return { header, rows: lines }
        })
}

export function serializeBlocks(blocks: ReflowBlock[]) {
    return blocks
        .filter((block) => block.header || block.rows.length)
        .map((block) => [...(block.header ? [block.header] : []), ...block.rows].join("\n"))
        .join("\n\n")
}

export function cloneBlocks(blocks: ReflowBlock[]): ReflowBlock[] {
    return blocks.map((block) => ({ header: block.header, rows: [...block.rows] }))
}

// Move the row at rowIndex and every row after it in the same block into a new block inserted after it.
// The group header stays on the first block; the new block continues the same group.
export function splitRows(blocks: ReflowBlock[], blockIndex: number, rowIndex: number): ReflowBlock[] {
    const block = blocks[blockIndex]
    if (!block) return cloneBlocks(blocks)
    if (!Number.isInteger(rowIndex) || rowIndex <= 0 || rowIndex >= block.rows.length) return cloneBlocks(blocks)

    const next = cloneBlocks(blocks)
    const moved = next[blockIndex].rows.slice(rowIndex)
    next[blockIndex].rows = next[blockIndex].rows.slice(0, rowIndex)
    next.splice(blockIndex + 1, 0, { header: "", rows: moved })
    return next
}

// Append this group's rows to the previous group and drop the merged group.
export function mergeGroups(blocks: ReflowBlock[], blockIndex: number): ReflowBlock[] {
    if (blockIndex <= 0 || blockIndex >= blocks.length) return cloneBlocks(blocks)

    const next = cloneBlocks(blocks)
    const previous = next[blockIndex - 1]
    const current = next[blockIndex]
    if (!previous.header && current.header) previous.header = current.header
    previous.rows.push(...current.rows)
    next.splice(blockIndex, 1)
    return next
}
