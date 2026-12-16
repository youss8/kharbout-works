import { copied } from '../../lib/kw/iconswap';
import { swap } from '../../lib/kw/swap';

/**
 * Copying source out of a reader. The button that was pressed answers in place: its icon becomes
 * the tick and its label “Copied” (M33 with M31). The status line is then only the announcement for
 * screen readers; it is shown when the copy fails and the text is selected for a manual copy.
 */
export function bindSourceCopy(container: HTMLElement) {
    const feedback = container.querySelector<HTMLElement>('.feedback')!;
    const manual = container.querySelector<HTMLLabelElement>('.manual-copy')!;
    const copy = async (source: string, button?: HTMLElement | null) => {
        manual.hidden = true;
        try {
            await navigator.clipboard.writeText(source);
            feedback.classList.toggle('kw-sr', Boolean(button));
            if (button) {
                copied(button);
                feedback.textContent = 'Source copied.';
            } else {
                // No button to answer: the confirmation rises in (M31).
                swap(feedback, 'Source copied.', { from: '', mode: 'line' });
            }
        } catch {
            const field = manual.querySelector('textarea')!;
            manual.hidden = false;
            field.value = source;
            field.focus();
            field.select();
            feedback.classList.remove('kw-sr');
            feedback.textContent = 'Source selected for manual copy.';
        }
    };
    container.addEventListener('click', (event) => {
        if (!(event.target instanceof Element)) return;
        const button = event.target.closest<HTMLElement>('[data-copy-file]');
        const code = button?.closest('section')?.querySelector('pre code')?.textContent;
        if (code) void copy(code, button);
    });
    return copy;
}
