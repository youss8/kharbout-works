import { isLivewireOwned } from './motion';

/**
 * The hero showcase (`[data-showcase]`): real screens of the three systems, one at a time. The
 * server shows the first screen and hides the switcher, so the hero reads the same without scripts.
 * Here the switcher appears and the screens change on their own until the reader chooses one.
 */

const ADVANCE_MS = 5000;

export function initShowcase(doc: Document): void {
    const root = doc.querySelector<HTMLElement>('[data-showcase]');
    // Livewire would morph the panels back; the Laravel home renders them inside wire:ignore.
    if (!root || isLivewireOwned(root)) return;
    const panels = [...root.querySelectorAll<HTMLElement>('[data-showcase-panel]')];
    const tabs = root.querySelector<HTMLElement>('[data-showcase-tabs]');
    const buttons = [...root.querySelectorAll<HTMLButtonElement>('button[data-showcase-show]')];
    if (!tabs || panels.length < 2 || buttons.length !== panels.length) return;

    let current = 0;
    const show = (index: number) => {
        current = index;
        panels.forEach((panel, n) => {
            panel.toggleAttribute('data-active', n === index);
            // A hidden screen keeps its place in the stack; take its link out of the tab order.
            panel.inert = n !== index;
        });
        buttons.forEach((button, n) => button.setAttribute('aria-pressed', String(n === index)));
    };
    show(0);
    tabs.hidden = false;

    let timer: ReturnType<typeof setInterval> | undefined;
    /** The reader has taken over: the screens stay where they put them. */
    const stop = () => {
        clearInterval(timer);
        timer = undefined;
    };
    buttons.forEach((button, n) =>
        button.addEventListener('click', () => {
            stop();
            show(n);
        }),
    );
    root.addEventListener('focusin', stop);

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    timer = setInterval(() => {
        if (!root.isConnected) return stop();
        // Wait while the tab is in the background or the reader is pointing at a screen.
        if (doc.hidden || root.matches(':hover')) return;
        show((current + 1) % panels.length);
    }, ADVANCE_MS);
}
