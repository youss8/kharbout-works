/**
 * M34 clear dissolve. A field that holds one short query gets one clear button inside it
 * (`.kw-clearable`). Pressed, the field is emptied at once and a copy of what it held is left on it
 * for a moment: the letters soften and drift towards the button, the last one first.
 *
 *   <span class="kw-clearable" data-clearable>
 *       <input placeholder="…" />
 *       <button class="kw-clearable__btn" type="button" aria-label="Clear search" hidden>…</button>
 *   </span>
 *
 *   clear(input)       empty the field as a visitor would: dissolve, then the field's own `input` event
 *   dissolve(input)    only leave the copy, for a script that empties the field itself
 *
 * A button elsewhere that empties the field (“Clear filters”) is marked `data-clears="<input id>"`,
 * and the word leaves the same way before that button's own handler runs.
 *
 * The button shows while the field holds text. That is read from `:placeholder-shown` in CSS, so it
 * is right however the value was set, and the field must have a placeholder.
 */

/* Letters of a joined script change shape when they are separated, so such text leaves word by word. */
const joined = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFC]/;
const STEP = 22;
const RUN = 200;

const ghosts = new WeakMap<HTMLInputElement, HTMLElement>();
const clearing = new WeakSet<HTMLInputElement>();

const still = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;
const wrapOf = (input: HTMLInputElement): HTMLElement | null =>
    input.parentElement?.matches('.kw-clearable[data-ready]') ? input.parentElement : null;

/** The wrapper follows the direction of what is typed, so the button stays at the end of the text. */
function face(input: HTMLInputElement): void {
    const wrap = wrapOf(input);
    if (!wrap || ghosts.has(input)) return;
    const direction = getComputedStyle(input).direction;
    if (wrap.dir !== direction) wrap.dir = direction;
}

function drop(input: HTMLInputElement): void {
    ghosts.get(input)?.remove();
    ghosts.delete(input);
    wrapOf(input)?.removeAttribute('data-clearing');
    face(input);
}

/** Leave a copy of the field's text on the field and let it dissolve. The value is not touched. */
export function dissolve(input: HTMLInputElement): void {
    const wrap = wrapOf(input);
    const text = input.value;
    drop(input);
    // Text wider than the field is scrolled inside it, and a copy could not be laid over it.
    if (!wrap || !text || still() || input.scrollWidth > input.clientWidth) return;

    const style = getComputedStyle(input);
    const rtl = style.direction === 'rtl';
    const ghost = document.createElement('span');
    ghost.className = 'kw-clearable__ghost';
    ghost.setAttribute('aria-hidden', 'true');
    ghost.dir = rtl ? 'rtl' : 'ltr';
    for (const property of [
        'fontFamily',
        'fontSize',
        'fontWeight',
        'fontStyle',
        'fontStretch',
        'fontVariationSettings',
        'letterSpacing',
    ] as const) {
        ghost.style[property] = style[property];
    }
    const edge = rtl
        ? parseFloat(style.paddingRight) + parseFloat(style.borderRightWidth)
        : parseFloat(style.paddingLeft) + parseFloat(style.borderLeftWidth);
    ghost.style.paddingInlineStart = `${edge}px`;

    const parts = joined.test(text) ? text.split(/(\s+)/).filter(Boolean) : Array.from(text);
    ghost.style.setProperty('--kw-dissolve-step', `${Math.min(STEP, RUN / parts.length)}ms`);
    parts.forEach((part, index) => {
        const piece = document.createElement('span');
        piece.textContent = part;
        piece.style.setProperty('--i', String(parts.length - 1 - index));
        ghost.append(piece);
    });

    wrap.setAttribute('data-clearing', '');
    wrap.append(ghost);
    ghosts.set(input, ghost);
    Promise.all(ghost.getAnimations({ subtree: true }).map((animation) => animation.finished)).then(
        () => {
            if (ghosts.get(input) === ghost) drop(input);
        },
        () => undefined,
    );
}

/** Empty the field: its text dissolves, and its own `input` event tells the page, as typing would. */
export function clear(input: HTMLInputElement): void {
    if (!input.value) return;
    dissolve(input);
    input.value = '';
    clearing.add(input);
    input.dispatchEvent(new Event('input', { bubbles: true }));
    clearing.delete(input);
}

function enhance(wrap: HTMLElement): void {
    const input = wrap.querySelector<HTMLInputElement>(':scope > input');
    const button = wrap.querySelector<HTMLButtonElement>(':scope > .kw-clearable__btn');
    if (!input || !button || wrap.hasAttribute('data-ready')) return;
    wrap.setAttribute('data-ready', '');
    button.hidden = false;

    // Typing over a word that is still leaving removes the copy at once.
    input.addEventListener('input', () => {
        if (!clearing.has(input)) drop(input);
        face(input);
    });
    input.addEventListener('focus', () => face(input));
    // Inside a dialog, Escape belongs to the dialog.
    if (!input.closest('dialog')) {
        input.addEventListener('keydown', (event) => {
            if (event.key !== 'Escape' || !input.value) return;
            event.preventDefault();
            clear(input);
        });
    }
    // The press must not take the cursor out of the field.
    button.addEventListener('pointerdown', (event) => event.preventDefault());
    button.addEventListener('click', () => {
        clear(input);
        input.focus({ preventScroll: true });
    });
    face(input);
}

export function initClearable(root: ParentNode = document): void {
    root.querySelectorAll<HTMLElement>('[data-clearable]').forEach(enhance);
    const page = document.documentElement;
    if (page.dataset.kwClears) return;
    page.dataset.kwClears = '1';
    // Capture, so the copy is taken before the pressed button's own handler empties the field.
    document.addEventListener(
        'click',
        (event) => {
            const button =
                event.target instanceof Element
                    ? event.target.closest<HTMLElement>('[data-clears]')
                    : null;
            const input = button && document.getElementById(button.dataset.clears ?? '');
            if (input instanceof HTMLInputElement) dissolve(input);
        },
        true,
    );
}
