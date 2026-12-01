import { initApproval } from './approval';
import { initBrief } from './brief';
import { initFooterName } from './fit';
import { applyLanguage, bindLanguageSwitch } from './i18n';
import { initMotion } from './motion';
import { initReviewer } from './reviewer';
import { initShell } from './shell';
import { initThesis } from './thesis';

/** Start the Marked Up behaviour. Safe to call twice: the second call does nothing. */
export function initKw(opts: { email: string }): void {
    const root = document.documentElement;
    if (root.dataset.kwInit) return;
    root.dataset.kwInit = '1';

    root.classList.add('kw-js');
    initShell(document);
    applyLanguage(document);
    bindLanguageSwitch(document);
    initMotion(document);
    initApproval(document);
    initThesis(document);
    initBrief(document);
    initReviewer(document, opts);
    initFooterName(document);
}
