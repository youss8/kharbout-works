/**
 * M33 icon swap. An icon that stands for a state changes with it: the old icon shrinks, softens and
 * fades while the new one grows into the same square (`.kw-iconswap`, two icons in one grid cell).
 * The motion is CSS; these helpers only say which of the two icons is on.
 *
 *   setIcon(button, true)      show the second icon of the pair inside the button
 *   tick(button)               show it for two seconds, then the first again
 *   copied(button)             a copy button's answer: the tick, and its label swapped to “Copied” (M31)
 */

import { swap } from './swap';

const timers = new WeakMap<Element, number>();

/** Show the second (`true`) or the first icon of the pair in, or at, `host`. */
export function setIcon(host: Element | null | undefined, second: boolean): void {
    const pair = host?.matches('.kw-iconswap') ? host : host?.querySelector('.kw-iconswap');
    if (!pair) return;
    if (second) pair.setAttribute('data-icon', 'b');
    else pair.removeAttribute('data-icon');
}

/** Run `back` after `ms`, replacing any earlier wait on the same button. */
function later(host: Element, back: () => void, ms: number): void {
    clearTimeout(timers.get(host));
    timers.set(host, window.setTimeout(back, ms));
}

/** The second icon for `ms`, then the first again: a press that was carried out. */
export function tick(host: Element | null | undefined, ms = 2000): void {
    if (!host) return;
    setIcon(host, true);
    later(host, () => setIcon(host, false), ms);
}

/**
 * A copy button answers in place, on one timer: its icon, when it has one, becomes the tick, and its
 * label (`[data-label]`, or the button's own text) is swapped to `to` and back, in a box that keeps
 * its width.
 */
export function copied(button: HTMLElement, to = 'Copied', ms = 2000): void {
    const label = button.querySelector<HTMLElement>('[data-label]') ?? button;
    const rest = button.dataset.label ?? (label.textContent ?? '').replace(/\s+/g, ' ').trim();
    button.dataset.label = rest;
    setIcon(button, true);
    swap(label, to, { hold: true });
    later(
        button,
        () => {
            setIcon(button, false);
            swap(label, rest, { dir: -1, hold: true });
        },
        ms,
    );
}
