import { Alpine, Livewire } from '../../vendor/livewire/livewire/dist/livewire.esm.js';
import '../../src/styles/kw/fonts.css';
import home from '../../src/data/portfolio-home.json';
import { initKw } from '../../src/lib/kw';
import { isGerman } from '../../src/lib/kw/i18n';
import { isLivewireOwned } from '../../src/lib/kw/motion';
import registerAsk from '../../src/components/layout/ask-palette';
import '../css/workbench.css';

registerAsk(Alpine);

// The server always renders English. After a round trip, put the German copy back on the live
// markup that Livewire just morphed; wire:ignore sections never lost it.
Livewire.hook('morphed', ({ el }: { el: HTMLElement }) => {
    if (!isGerman()) return;
    el.querySelectorAll<HTMLElement>('[data-de]').forEach((node) => {
        const de = node.dataset.de ?? '';
        if (isLivewireOwned(node) && node.innerHTML !== de) node.innerHTML = de;
    });
});

Livewire.start();
try {
    initKw({ email: home.email });
} catch (error) {
    console.error('[kw] initKw failed:', error);
}
