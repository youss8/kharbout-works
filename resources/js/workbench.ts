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
