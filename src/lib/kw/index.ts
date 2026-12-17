import { initBrief } from './brief';
import { initClearable } from './clearable';
import { initFilm } from './film';
import { initFooterCurtain, initFooterName } from './fit';
import { initHome } from './home';
import { initInkwell } from './inkwell';
import { initMotion } from './motion';
import { initPop } from './pop';
import { runSafely } from './pure';
import { initScrub } from './scrub';
import { initShell } from './shell';
import { initThesis } from './thesis';

/**
 * Start the Marked Up behaviour. Safe to call twice: the second call does nothing. Each part starts
 * on its own, so one that throws is logged and the others (and Alpine or Livewire after them) still run.
 */
/* `opts` is kept for the callers that still pass the contact address; nothing here reads it now. */
export function initKw(opts?: { email: string }): void {
    void opts;
    const root = document.documentElement;
    if (root.dataset.kwInit) return;
    root.dataset.kwInit = '1';

    root.classList.add('kw-js');
    runSafely(
        [
            ['shell', () => initShell(document)],
            ['ink well', () => initInkwell(document)],
            ['clearable', () => initClearable(document)],
            ['motion', () => initMotion(document)],
            ['pop', () => initPop(document)],
            ['thesis', () => initThesis(document)],
            ['brief', () => initBrief(document)],
            ['home', () => initHome(document)],
            ['film', () => initFilm(document)],
            ['scrub', () => initScrub(document)],
            ['footer name', () => initFooterName(document)],
            ['footer curtain', () => initFooterCurtain(document)],
        ],
        (name, error) => console.error(`[kw] ${name} failed to start:`, error),
    );
}
