import { isLivewireOwned } from './motion';
import { progressThrough } from './pure';

type Thesis = { el: HTMLElement; words: HTMLElement[] };

/** Words in `.kw-thesis__text` fill in as the reader scrolls through the passage. */
export function initThesis(doc: Document): void {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const theses: Thesis[] = [];

    for (const el of doc.querySelectorAll<HTMLElement>('.kw-thesis__text')) {
        if (isLivewireOwned(el)) continue;
        const words: HTMLElement[] = [];
        const walk = (node: Node, key: boolean) => {
            for (const child of [...node.childNodes]) {
                if (child.nodeType === Node.TEXT_NODE) {
                    const frag = doc.createDocumentFragment();
                    for (const part of (child.textContent ?? '').split(/(\s+)/)) {
                        if (!part) continue;
                        if (/^\s+$/.test(part)) {
                            const prev = words[words.length - 1];
                            if (
                                key &&
                                prev?.classList.contains('is-key') &&
                                prev.parentNode === frag
                            ) {
                                prev.textContent += part;
                            } else {
                                frag.append(part);
                            }
                            continue;
                        }
                        const w = doc.createElement('span');
                        w.className = `kw-thesis__w${key ? ' is-key' : ''}`;
                        w.textContent = part;
                        words.push(w);
                        frag.append(w);
                    }
                    child.parentNode?.replaceChild(frag, child);
                } else if (child instanceof HTMLElement) {
                    walk(child, key || child.classList.contains('kw-thesis__key'));
                }
            }
        };
        walk(el, false);
        theses.push({ el, words });
    }
    if (!theses.length) return;

    const fill = () => {
        for (const { el, words } of theses) {
            const rect = el.getBoundingClientRect();
            const p = reduce ? 1 : progressThrough(rect.top, rect.height, innerHeight);
            const on = Math.round(p * words.length);
            words.forEach((w, i) => w.toggleAttribute('data-on', i < on));
        }
    };
    let ticking = false;
    addEventListener(
        'scroll',
        () => {
            if (ticking) return;
            ticking = true;
            requestAnimationFrame(() => {
                ticking = false;
                fill();
            });
        },
        { passive: true },
    );
    fill();
}
