/** Pure helpers for the Marked Up behaviour modules. No DOM access here. */

export type Mark = { id: string; page: string; pageName: string; text: string; at: string };

/** "17,21-26" becomes {17, 21..26}. Blanks and garbage are ignored. */
export function parseLineRanges(spec: string): Set<number> {
    const lines = new Set<number>();
    for (const part of spec.split(',')) {
        const match = /^\s*(\d+)\s*(?:-\s*(\d+))?\s*$/.exec(part);
        if (!match) continue;
        const start = Number(match[1]);
        const end = match[2] === undefined ? start : Number(match[2]);
        for (let n = start; n <= end; n++) lines.add(n);
    }
    return lines;
}

/** How far a block has been read: 0 until its top reaches 85% of the viewport, 1 once it has passed. */
export function progressThrough(top: number, height: number, viewport: number): number {
    const p = (viewport * 0.85 - top) / (height + viewport * 0.35);
    return Math.min(1, Math.max(0, p));
}

/** Font size (in the unit measured at 100) that makes the text fill the available width. */
export function fitFontSize(available: number, measuredAt100: number): number {
    if (!(measuredAt100 > 0)) return 100;
    return ((100 * available) / measuredAt100) * 0.995;
}

/** Plain-text export of the reader's marks, grouped by page in order of first appearance. */
export function notesToText(marks: Mark[]): string {
    const groups = new Map<string, string[]>();
    for (const mark of marks) {
        const lines = groups.get(mark.pageName) ?? [];
        lines.push(`• “${mark.text}”`);
        groups.set(mark.pageName, lines);
    }
    let out = 'My notes on Youssef Kharbout’s portfolio\n';
    for (const [name, lines] of groups) out += `\n${name}\n${lines.join('\n')}\n`;
    return out;
}

export function shouldCaptureSelection(text: string, inEditable: boolean): boolean {
    return !inEditable && text.length >= 2 && text.length <= 400;
}
