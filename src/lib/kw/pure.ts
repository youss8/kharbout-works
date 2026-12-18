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

/**
 * Run each step in turn. A step that throws is reported once through `report` and skipped, so the
 * steps after it still run. Returns the names of the steps that failed.
 */
export function runSafely(
    steps: Array<[name: string, step: () => void]>,
    report: (name: string, error: unknown) => void,
): string[] {
    const failed: string[] = [];
    for (const [name, step] of steps) {
        try {
            step();
        } catch (error) {
            failed.push(name);
            report(name, error);
        }
    }
    return failed;
}

export function shouldCaptureSelection(text: string, inEditable: boolean): boolean {
    return !inEditable && text.length >= 2 && text.length <= 400;
}

export type ChunkRange = {
    startChunk: number;
    startOffset: number;
    endChunk: number;
    endOffset: number;
};

/**
 * Find `needle` in the text made of `chunks`, treating every run of whitespace (including runs that
 * cross chunk boundaries) as one space. Offsets point into the original, un-collapsed chunks.
 */
export function findNormalizedRange(chunks: string[], needle: string): ChunkRange | null {
    const want = needle.replace(/\s+/g, ' ').trim();
    if (!want) return null;
    let text = '';
    const where: Array<[number, number]> = [];
    chunks.forEach((chunk, c) => {
        for (let o = 0; o < chunk.length; o++) {
            if (/\s/.test(chunk[o])) {
                if (text === '' || text.endsWith(' ')) continue;
                text += ' ';
            } else {
                text += chunk[o];
            }
            where.push([c, o]);
        }
    });
    const at = text.indexOf(want);
    if (at < 0) return null;
    const first = where[at];
    const last = where[at + want.length - 1];
    return {
        startChunk: first[0],
        startOffset: first[1],
        endChunk: last[0],
        endOffset: last[1] + 1,
    };
}

/** One key per page: `/cv`, `/cv/` and `/cv/index.html` are the same page. */
export function normalizePage(path: string): string {
    const clean = path
        .split(/[?#]/)[0]
        .replace(/\/index\.html$/, '')
        .replace(/\/+$/, '');
    return clean || '/';
}

export type FigurePart = { text: string; number: boolean };

/**
 * Cut a figure's text into its numbers and the words around them, for the number pop-in (M30):
 * "about 27,600" becomes "about " and "27,600". A separator counts as part of a number only
 * between two digits, so the full stop that ends a sentence stays with the words.
 */
export function splitFigure(text: string): FigurePart[] {
    const parts: FigurePart[] = [];
    let at = 0;
    for (const match of text.matchAll(/\d(?:[\d.,]*\d)?/g)) {
        if (match.index > at) parts.push({ text: text.slice(at, match.index), number: false });
        parts.push({ text: match[0], number: true });
        at = match.index + match[0].length;
    }
    if (at < text.length) parts.push({ text: text.slice(at), number: false });
    return parts;
}

/** Letters joined in writing (Hebrew, Arabic and their neighbours): a word of them is never cut. */
const JOINED = /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufefc]/;

/** True when a text holds a script whose letters join, so the text swap (M31) moves it whole. */
export function hasJoinedScript(text: string): boolean {
    return JOINED.test(text);
}

/**
 * How many leading characters two labels share, for the text swap (M31): "Copy email" and "Copied"
 * share "Cop", so those letters hold still and only the rest is swapped. Two numbers keep every
 * shared leading digit ("01" and "02" keep the 0). Other labels keep nothing unless they share at
 * least two characters, since one held letter reads as a stutter. A joined script is never cut.
 */
export function sharedStart(from: string, to: string): number {
    if (hasJoinedScript(from) || hasJoinedScript(to)) return 0;
    const a = [...from];
    const b = [...to];
    let n = 0;
    while (n < a.length && n < b.length && a[n] === b[n]) n++;
    const numbers = /^\d+$/.test(from) && /^\d+$/.test(to);
    if (!numbers && n < 2) return 0;
    // Counted in UTF-16 units, so the caller can slice both labels with it.
    return a.slice(0, n).join('').length;
}

/** An h1 that something else fills or splits is left as the page wrote it. */
const TITLE_LEFT_ALONE =
    /\bkw-split-ready\b|\bkw-rise\b|\bdata-no-rise\b|\sx-(?:text|html)=|\swire:/;

/**
 * M3 at build time: wrap each word of the page title in a mask (`i.kw-w > i`, numbered by --i), so
 * the headline rise is plain CSS and starts with the first paint. Tags inside the title, such as
 * the highlighter mark, are kept. Returns the wrapped markup and the number of words.
 */
export function wrapTitleWords(inner: string): { html: string; words: number } {
    let words = 0;
    const html = inner.replace(
        /(<!--[\s\S]*?-->|<[^>]+>)|([^<\s]+)/g,
        (all, tag: string, word: string) =>
            tag ? tag : `<i class="kw-w"><i style="--i:${words++}">${word}</i></i>`,
    );
    return { html, words };
}

/**
 * Wrap the first h1 inside <main> of a rendered page (see wrapTitleWords). The h1 gains the class
 * `kw-rise` and `--n`, its number of words, which times the highlighter stroke after them.
 */
export function wrapPageTitle(page: string): string {
    return page.replace(
        /(<main\b[\s\S]*?<h1\b)([^>]*)>([\s\S]*?)<\/h1>/,
        (all, before: string, attrs: string, inner: string) => {
            if (TITLE_LEFT_ALONE.test(attrs)) return all;
            const { html, words } = wrapTitleWords(inner);
            if (!words) return all;
            let next = /\sclass="/.test(attrs)
                ? attrs.replace(/\sclass="([^"]*)"/, ' class="$1 kw-rise"')
                : attrs + ' class="kw-rise"';
            next = /\sstyle="/.test(next)
                ? next.replace(/\sstyle="([^"]*)"/, ` style="$1;--n:${words}"`)
                : next + ` style="--n:${words}"`;
            return `${before}${next}>${html}</h1>`;
        },
    );
}
