import { Alpine, Livewire } from '../../vendor/livewire/livewire/dist/livewire.esm.js';
import '../../src/styles/kw/fonts.css';
import home from '../../src/data/portfolio-home.json';
import { initKw } from '../../src/lib/kw';
import registerAsk from '../../src/components/layout/ask-palette';
import '../css/workbench.css';

registerAsk(Alpine);

Livewire.start();
try {
    initKw({ email: home.email });
} catch (error) {
    console.error('[kw] initKw failed:', error);
}
