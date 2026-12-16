import { hasJoinedScript, sharedStart } from './pure';

/**
 * M31 text swap. When a label changes in place, the part that changed lifts off the line and fades
 * while its replacement rises into it (motion.css draws both). The letters the two labels start
 * with hold still, and the direction says which way the reader moved: up for forward, down for back.
 *
 *   swap(button, 'Copied', { hold: true })          a label; its box never shrinks
 *   swap(counter, '02', { dir: 1 })                 a counter; the 0 holds, the 1 gives way to the 2
 *   swap(title, name, { mode: 'line', dir: -1 })    a heading or sentence, set word by word
 *   swap(status, 'Source copied.', { from: '', mode: 'line' })   nothing to leave: it only arrives
 *
 * The element's text is the new label from the first frame: the old part is drawn by a pseudo-element
 * on a hidden span, so a screen reader, a test and a copy all get the one true label. The spans exist
 * only while they move, and the plain text is put back after. With reduced motion, without layout or
 * without the Web Animations API the text simply changes.
 */

export type SwapOptions = {
    /** The label being replaced, when it is not what the element holds (another panel's text). */
    from?: string;
    /** 1 (default): the new text comes up from below. -1: it comes down from above. */
    dir?: 1 | -1;
    /** `label` (default) is one line and may keep shared letters; `line` wraps and arrives by word. */
    mode?: 'label' | 'line';
    /** Keep the element at least as wide as it is now, so a button never shrinks under the pointer. */
    hold?: boolean;
    /** `false` swaps the whole label even when the two start alike. */
    keep?: boolean;
};

const runs = new WeakMap<HTMLElement, object>();
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function part(doc: Document, name: string, text = ''): HTMLSpanElement {
    const span = doc.createElement('span');
    span.className = name;
    span.textContent = text;
    return span;
}

/** Put the plain text back once everything has settled, unless a later swap has taken over. */
function settle(el: HTMLElement, to: string, run: object): void {
    const done = () => {
        if (runs.get(el) !== run) return;
        runs.delete(el);
        if (el.isConnected && el.querySelector('.kw-swap')) el.textContent = to;
    };
    const running = el.getAnimations?.({ subtree: true }) ?? [];
    if (!running.length) return done();
    void Promise.allSettled(running.map((animation) => animation.finished)).then(done);
}

export function swap(el: HTMLElement, to: string, options: SwapOptions = {}): void {
    const doc = el.ownerDocument;
    // White space round a label in the markup is not part of the label.
    const from = options.from ?? (el.textContent ?? '').replace(/\s+/g, ' ').trim();
    const moving = runs.has(el);
    if (from === to && !moving) return;
    const before = el.getBoundingClientRect();
    if (options.hold && before.width) {
        const held = Number.parseFloat(el.style.minInlineSize) || 0;
        el.style.minInlineSize = `${Math.max(held, before.width)}px`;
    }
    if (from === to || reduced() || !before.width || !el.getAnimations) {
        runs.delete(el);
        el.textContent = to;
        return;
    }

    const line = options.mode === 'line';
    const keep = line || options.keep === false ? 0 : sharedStart(from, to);
    const wrap = part(doc, line ? 'kw-swap kw-swap--line' : 'kw-swap');
    wrap.style.setProperty('--kw-swap-dir', String(options.dir === -1 ? -1 : 1));

    // 1. The old label, laid out as it stands, to learn where its changing part sits.
    const oldKeep = part(doc, 'kw-swap__keep', from.slice(0, keep));
    const oldTail = part(doc, 'kw-swap__keep', from.slice(keep));
    wrap.append(oldKeep, oldTail);
    el.replaceChildren(wrap);
    const keptAt = oldKeep.getBoundingClientRect();
    const leftAt = oldTail.getBoundingClientRect();

    // 2. The new label. Its text is all the element holds from here on.
    const newKeep = part(doc, 'kw-swap__keep', to.slice(0, keep));
    const arriving: Array<HTMLElement | string> = [];
    if (line && !hasJoinedScript(to)) {
        const words = to.split(' ');
        wrap.style.setProperty('--kw-swap-step', `${Math.min(34, 240 / words.length)}ms`);
        words.forEach((word, i) => {
            const span = part(doc, 'kw-swap__in', word);
            span.style.setProperty('--i', String(i));
            arriving.push(span);
            if (i < words.length - 1) arriving.push(' ');
        });
    } else {
        arriving.push(
            part(doc, line ? 'kw-swap__in kw-swap__in--whole' : 'kw-swap__in', to.slice(keep)),
        );
    }
    wrap.replaceChildren(...(keep ? [newKeep] : []), ...arriving);

    // 3. The old part, for the eye only: out of the flow, where it stood.
    const leaving = from.slice(keep);
    if (leaving) {
        const ghost = part(doc, 'kw-swap__out');
        ghost.setAttribute('aria-hidden', 'true');
        ghost.dataset.text = leaving;
        wrap.append(ghost);
        if (!line) {
            const box = wrap.getBoundingClientRect();
            ghost.style.left = `${leftAt.left - box.left}px`;
            ghost.style.top = `${leftAt.top - box.top}px`;
        }
    }
    // Kept letters slide to their new place when the label is centred and its width changed.
    if (keep) {
        const dx = keptAt.left - newKeep.getBoundingClientRect().left;
        if (Math.abs(dx) > 0.5) newKeep.style.setProperty('--kw-swap-dx', `${dx}px`);
    }

    const run = {};
    runs.set(el, run);
    settle(el, to, run);
}
