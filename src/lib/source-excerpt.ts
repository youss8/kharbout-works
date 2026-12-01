import { readFileSync } from 'node:fs';

/**
 * Lines of a real source file for the code panels, read when the static site builds. This is the
 * build-time twin of App\Support\SourceExcerpt, so the static home prints the same escaped and
 * coloured lines as the Laravel one (tests/Tall/home-parity.spec.mjs compares the two).
 *
 * highlightSourceLine() cuts a line into tokens and escapes each one, exactly as PHP's e() does,
 * before it wraps keywords, strings, comments and function calls in the .k, .s, .c and .f spans.
 * The only markup in the result is those spans, whatever the source file contains.
 */

const KEYWORDS = new Set([
    'abstract',
    'array',
    'as',
    'bool',
    'break',
    'case',
    'catch',
    'class',
    'const',
    'continue',
    'default',
    'do',
    'echo',
    'else',
    'elseif',
    'enum',
    'extends',
    'false',
    'final',
    'finally',
    'float',
    'fn',
    'for',
    'foreach',
    'function',
    'if',
    'implements',
    'int',
    'interface',
    'match',
    'mixed',
    'namespace',
    'new',
    'null',
    'private',
    'protected',
    'public',
    'readonly',
    'return',
    'self',
    'static',
    'string',
    'switch',
    'throw',
    'trait',
    'true',
    'try',
    'use',
    'void',
    'while',
]);

// A comment, a quoted string, a variable, a name followed by "(", any other name, anything else.
// PHP's /u flag makes \w match any Unicode letter or digit, so \w is spelled out the same way here.
const W = String.raw`[\p{L}\p{N}_]`;
const TOKEN = new RegExp(
    String.raw`(?<comment>\/\/.*)` +
        String.raw`|(?<string>'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")` +
        String.raw`|(?<variable>\$${W}+)` +
        String.raw`|(?<call>[A-Za-z_]${W}*(?=\())` +
        String.raw`|(?<name>[A-Za-z_]${W}*)` +
        String.raw`|[^'"/$A-Za-z_]+|.`,
    'gsu',
);

const ENTITIES: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
};

/** PHP's e(): htmlspecialchars() with ENT_QUOTES. */
function escape(text: string): string {
    return text.replace(/[&<>"']/g, (char) => ENTITIES[char]);
}

/** One PHP line as escaped HTML with syntax colouring. */
export function highlightSourceLine(line: string): string {
    let html = '';
    for (const token of line.matchAll(TOKEN)) {
        const text = token[0];
        const groups = token.groups ?? {};
        const word = groups.call ?? groups.name;
        const kind =
            groups.comment !== undefined
                ? 'c'
                : groups.string !== undefined
                  ? 's'
                  : word !== undefined && KEYWORDS.has(text)
                    ? 'k'
                    : groups.call !== undefined
                      ? 'f'
                      : null;
        html += kind === null ? escape(text) : `<span class="${kind}">${escape(text)}</span>`;
    }
    return html;
}

/**
 * Lines $from to $to of a file (relative to the project root while Astro builds), each paired
 * with its line number. Missing lines come back empty, as in SourceExcerpt::lines().
 */
export function readSourceLines(path: string, from: number, to: number): Array<[number, string]> {
    const source = readFileSync(path, 'utf8').split('\n');
    const lines: Array<[number, string]> = [];
    for (let number = from; number <= to; number++) {
        lines.push([number, (source[number - 1] ?? '').replace(/\r+$/, '')]);
    }
    return lines;
}
