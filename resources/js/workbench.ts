import { Alpine, Livewire } from '../../vendor/livewire/livewire/dist/livewire.esm.js';
import '../../src/styles/kw/fonts.css';
import home from '../../src/data/portfolio-home.json';
import { initKw } from '../../src/lib/kw';
import { preloadFilm } from '../../src/lib/kw/film';
import { whenShown } from '../../src/lib/kw/shown';
import registerAsk from '../../src/components/layout/ask-palette';
import '../css/workbench.css';

registerAsk(Alpine);
// On the home page, fetch the film's script now so it is ready when the page starts.
preloadFilm(document);

type ReadingAction = 'selectReading' | 'selectInstrument';
type ReadingApi = Record<ReadingAction, (id: string) => Promise<void>>;

// Keep the last confirmed result visible. Only a successful response can change
// the pressed choice, and a retry must send exactly the selection that failed.
Alpine.data('readingPanel', (wire: ReadingApi) => ({
    pending: false,
    failed: null as { action: ReadingAction; id: string } | null,
    async choose(action: ReadingAction, id: string) {
        if (this.pending) return;
        this.pending = true;
        this.failed = null;
        try {
            await wire[action](id);
        } catch {
            this.failed = { action, id };
        } finally {
            this.pending = false;
        }
    },
    retry() {
        if (this.failed) return this.choose(this.failed.action, this.failed.id);
    },
}));

// A page prerendered on hover is not on screen yet. Livewire, Alpine and the page's motion start
// when the reader opens it; an ordinary load starts them here, at once, as before.
whenShown(() => {
    Livewire.start();
    try {
        initKw({ email: home.email });
    } catch (error) {
        console.error('[kw] initKw failed:', error);
    }
});
