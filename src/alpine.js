import Alpine from 'alpinejs';
import home from './data/portfolio-home.json';
import { initKw } from './lib/kw';
import { preloadFilm } from './lib/kw/film';
import { whenShown } from './lib/kw/shown';
import registerAsk, { isSearchShortcut } from './components/layout/ask-palette';

async function start() {
    registerAsk(Alpine);
    // A page-specific demo can still be downloading after the load event.
    // Remember the first search request until Alpine has bound the dialog.
    let searchRequested = false;
    const requestSearch = () => {
        searchRequested = true;
    };
    const earlyShortcut = (event) => {
        if (isSearchShortcut(event)) {
            event.preventDefault();
            requestSearch();
        }
    };
    window.addEventListener('keydown', earlyShortcut);
    window.addEventListener('yok-open-ask', requestSearch);
    // A page prerendered on hover is not on screen yet. Its motion and its Alpine components start
    // when the reader opens it (whenShown); an ordinary load starts them here, at once, as before.
    // Only downloads happen ahead: the film's script and the feature modules below.
    preloadFilm(document);
    // Before the feature imports, so the header controls respond as soon as the page loads.
    whenShown(() => {
        try {
            initKw({ email: home.email });
        } catch (error) {
            // Alpine must still start, so a broken behaviour module never takes every feature down.
            console.error('[kw] initKw failed:', error);
        }
    });
    const features = [
        [
            '[x-data="leaveDesk"], [x-data="attendanceDesk"]',
            () => import('./components/demos/hr-alpine.js'),
        ],
        [
            '[x-data="kpiCockpit"], [x-data="fundingFlow"]',
            () => import('./components/demos/portfolio-alpine.js'),
        ],
        [
            '[x-data="datePlanner"], [x-data="habitTracker"], [x-data="mealBuilder"]',
            () => import('./components/lab/prototypes.js'),
        ],
        ['[x-data="promptBuilder"]', () => import('./lib/prompt-builder/workspace')],
        ['[x-data="homeRace"]', () => import('./lib/home-race')],
    ];
    await Promise.all(
        features.map(async ([selector, load]) => {
            const roots = document.querySelectorAll(selector);
            if (!roots.length) return;
            try {
                (await load()).default(Alpine);
            } catch {
                for (const root of roots) {
                    root.setAttribute('x-ignore', '');
                    root.removeAttribute('x-cloak');
                    const message = document.createElement('p');
                    message.setAttribute('role', 'alert');
                    message.textContent =
                        'This interactive section could not load. Reload the page to try again.';
                    root.replaceChildren(message);
                }
            }
        }),
    );
    window.Alpine = Alpine;
    // Asked for after initKw above, so on a prerendered page it still starts after it.
    whenShown(() => {
        window.removeEventListener('keydown', earlyShortcut);
        window.removeEventListener('yok-open-ask', requestSearch);
        Alpine.start();
        if (searchRequested) window.dispatchEvent(new CustomEvent('yok-open-ask'));
    });
}

void start();
