/**
 * The rising headings: M3 (the page title, once per load) and M19 (a section heading, once, when
 * the reader reaches it). Both move words up through a mask (`i.kw-w > i`, kw/motion.css).
 *
 * Two rules hold for both. A heading is wrapped only while it moves: when the last word lands the
 * wrappers are taken out and the heading is plain text again, so the browser can find, select and
 * translate it as a sentence and it wraps freely on resize. And text the reader can already see is
 * never taken away to be raised: a title that was painted before this script ran stays as it is.
 *
 * The page title needs no script to arrive. Its words are wrapped when the page is built
 * (`wrapPageTitle` in pure.ts, called by src/middleware.ts) and the rise is plain CSS, so it starts
 * with the first paint. The script only tidies up after it. A title the build did not wrap (a
 * Laravel page) is wrapped here instead, when that is still early enough.
 */

/** Parts of a heading that another pattern moves (M30, M31, M10) are left alone, unwrapped. */
const OWNED_ELSEWHERE = '[data-pop], [data-swap], [data-count]';
/** Gap between two words on one line, in milliseconds. The gap between lines is --kw-line-step. */
const WORD_STEP = 45;
/** How long after the first paint a visible heading may still be wrapped, in milliseconds. */
const PAINT_GRACE = 300;

type Owned = (el: Element) => boolean;

/** Wrap each word in a mask, keeping inline elements such as .kw-mark. Returns the moving parts. */
export function wrapWords(el: HTMLElement): HTMLElement[] {
    const doc = el.ownerDocument;
    const words: HTMLElement[] = [];
    const walk = (node: Node) => {
        for (const child of [...node.childNodes]) {
            if (child.nodeType === Node.TEXT_NODE) {
                const frag = doc.createDocumentFragment();
                for (const part of (child.textContent ?? '').split(/(\s+)/)) {
                    if (!part) continue;
                    if (/^\s+$/.test(part)) {
                        frag.append(part);
                        continue;
                    }
                    const mask = doc.createElement('i');
                    mask.className = 'kw-w';
                    const word = doc.createElement('i');
                    word.textContent = part;
                    mask.append(word);
                    frag.append(mask);
                    words.push(word);
                }
                child.parentNode?.replaceChild(frag, child);
            } else if (
                child.nodeType === Node.ELEMENT_NODE &&
                !(child as Element).matches(OWNED_ELSEWHERE)
            ) {
                walk(child);
            }
        }
    };
    walk(el);
    return words;
}

/** Take the masks out again and join the text back into whole nodes. */
export function unwrapWords(el: HTMLElement): void {
    el.querySelectorAll<HTMLElement>('.kw-w').forEach((mask) => {
        const word = mask.firstElementChild ?? mask;
        mask.replaceWith(...word.childNodes);
    });
    el.normalize();
}

function wordsOf(el: HTMLElement): HTMLElement[] {
    return [...el.querySelectorAll<HTMLElement>('.kw-w > i')];
}

function ms(value: string, fallback: number): number {
    const n = parseFloat(value);
    if (!Number.isFinite(n)) return fallback;
    return /\d\s*s$/.test(value.trim()) && !value.trim().endsWith('ms') ? n * 1000 : n;
}

/**
 * Number the words by the line they stand on (--l) and their place on it (--i), as the heading
 * wraps right now. Returns the word that starts last and its delay in milliseconds.
 */
function setLines(el: HTMLElement, words: HTMLElement[]): { last?: HTMLElement; delay: number } {
    const step = ms(getComputedStyle(el).getPropertyValue('--kw-line-step'), 120);
    let line = -1;
    let top = Number.NaN;
    let place = 0;
    let last: HTMLElement | undefined;
    let longest = -1;
    for (const word of words) {
        // The mask keeps its place while the word inside it is moved, so it is the one to measure.
        const box = (word.parentElement ?? word).getBoundingClientRect();
        if (Number.isNaN(top) || Math.abs(box.top - top) > box.height / 2) {
            line += 1;
            top = box.top;
            place = 0;
        }
        word.style.setProperty('--l', String(line));
        word.style.setProperty('--i', String(place));
        const delay = line * step + place * WORD_STEP;
        if (delay >= longest) {
            longest = delay;
            last = word;
        }
        place += 1;
    }
    return { last, delay: Math.max(longest, 0) };
}

/** True once the page has been on screen long enough that its text is being read. */
function paintedAWhileAgo(): boolean {
    const paint = performance.getEntriesByName?.('first-contentful-paint')[0];
    return Boolean(paint) && performance.now() - paint.startTime > PAINT_GRACE;
}

function inView(el: Element): boolean {
    const box = el.getBoundingClientRect();
    return box.bottom > 0 && box.top < innerHeight;
}

/** Run `done` once, when `word` finishes moving or after `limit` ms, whichever is first. */
function whenLanded(
    word: HTMLElement | undefined,
    type: 'animationend' | 'transitionend',
    limit: number,
    done: () => void,
): void {
    let ran = false;
    const finish = () => {
        if (ran) return;
        ran = true;
        clearTimeout(timer);
        done();
    };
    const timer = setTimeout(finish, limit);
    word?.addEventListener(type, (event) => event.target === word && finish());
}

/**
 * M3. `title` is the page's h1. A title that arrives already split by its own page (the home
 * name, .kw-split-ready) is not ours.
 */
export function initTitleRise(
    doc: Document,
    title: HTMLElement | null,
    opts: { reduce: boolean; morphing: boolean; owned: Owned },
): void {
    for (const el of title ? [title] : []) {
        if (el.classList.contains('kw-split-ready')) continue;
        const built = el.classList.contains('kw-rise');
        const settle = () => {
            unwrapWords(el);
            // .kw-risen keeps the highlighter stroke's own arrival (kw-mark-in) running to its end.
            el.classList.replace('kw-rise', 'kw-risen');
        };
        // A title that morphs from the card the reader pressed (M2) is not raised as well.
        if (opts.reduce || (opts.morphing && el === title)) {
            if (built) settle();
            continue;
        }
        if (!built) {
            if (opts.owned(el) || paintedAWhileAgo()) continue;
            const words = wrapWords(el);
            if (!words.length) continue;
            words.forEach((word, i) => word.style.setProperty('--i', String(i)));
            el.style.setProperty('--n', String(words.length));
            el.classList.add('kw-rise');
        }
        const words = wordsOf(el);
        const enter = ms(getComputedStyle(el).getPropertyValue('--kw-enter'), 900);
        whenLanded(words.at(-1), 'animationend', 80 + words.length * 55 + enter + 400, settle);
    }
}

/**
 * M19. A heading marked [data-rise] waits below its masks and rises line by line when the reader
 * reaches it. The footer's line lies under the page until the page lifts off it (M12), so it is
 * started by where the page's edge is, not by being inside the window.
 */
export function initRise(doc: Document, reduce: boolean, owned: Owned): void {
    const heads = [...doc.querySelectorAll<HTMLElement>('[data-rise]')].filter((el) => !owned(el));
    if (reduce || !('IntersectionObserver' in window)) {
        heads.forEach((el) => el.classList.add('is-in'));
        return;
    }
    const late = paintedAWhileAgo();
    const waiting = new Set<HTMLElement>();
    for (const el of heads) {
        // Already on screen and already painted: it is being read, so it stays as it is.
        if ((late && inView(el)) || !wrapWords(el).length) {
            unwrapWords(el);
            el.classList.add('is-in');
            continue;
        }
        waiting.add(el);
    }

    const go = (el: HTMLElement) => {
        if (!waiting.delete(el)) return;
        const { last, delay } = setLines(el, wordsOf(el));
        const enter = ms(getComputedStyle(el).getPropertyValue('--kw-enter'), 900);
        el.classList.add('is-in');
        whenLanded(last, 'transitionend', delay + enter + 300, () => unwrapWords(el));
    };

    const seen: IntersectionObserver = new IntersectionObserver(
        (entries) => {
            for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                seen.unobserve(entry.target);
                go(entry.target as HTMLElement);
            }
        },
        { rootMargin: '0px 0px -12% 0px' },
    );
    const underPage = [...waiting].filter((el) => el.closest('.kw-footer'));
    for (const el of waiting) if (!underPage.includes(el)) seen.observe(el);
    if (!underPage.length) return;

    const main = doc.querySelector('main');
    let frame = 0;
    const check = () => {
        frame = 0;
        const edge = main?.getBoundingClientRect().bottom ?? Number.NEGATIVE_INFINITY;
        for (const el of underPage) {
            if (!waiting.has(el)) continue;
            const box = el.getBoundingClientRect();
            if (!box.height) continue;
            const reached = box.bottom > 0 && box.top < innerHeight * 0.88;
            // Started once the page's edge has cleared the upper half of the line.
            if (reached && edge <= box.top + box.height / 2) go(el);
        }
        if (!underPage.some((el) => waiting.has(el))) {
            removeEventListener('scroll', schedule);
            removeEventListener('resize', schedule);
        }
    };
    const schedule = () => {
        if (!frame) frame = requestAnimationFrame(check);
    };
    addEventListener('scroll', schedule, { passive: true });
    addEventListener('resize', schedule, { passive: true });
    schedule();
}
