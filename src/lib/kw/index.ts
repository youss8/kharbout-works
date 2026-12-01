import { initApproval } from './approval';
import { initBrief } from './brief';
import { initFooterCurtain, initFooterName } from './fit';
import { applyLanguage, bindLanguageSwitch } from './i18n';
import { initMotion } from './motion';
import { runSafely } from './pure';
import { initReviewer } from './reviewer';
import { initShell } from './shell';
import { initThesis } from './thesis';

/**
 * Start the Marked Up behaviour. Safe to call twice: the second call does nothing. Each part starts
 * on its own, so one that throws is logged and the others (and Alpine or Livewire after them) still run.
 */
export function initKw(opts: { email: string }): void {
    const root = document.documentElement;
    if (root.dataset.kwInit) return;
    root.dataset.kwInit = '1';

    root.classList.add('kw-js');
    runSafely(
        [
            ['shell', () => initShell(document)],
            ['language', () => applyLanguage(document)],
            ['language switch', () => bindLanguageSwitch(document)],
            ['motion', () => initMotion(document)],
            ['approval', () => initApproval(document)],
            ['thesis', () => initThesis(document)],
            ['brief', () => initBrief(document)],
            ['reviewer', () => initReviewer(document, opts)],
            ['footer name', () => initFooterName(document)],
            ['footer curtain', () => initFooterCurtain(document)],
        ],
        (name, error) => console.error(`[kw] ${name} failed to start:`, error),
    );
}
