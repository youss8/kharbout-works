import { Alpine, Livewire } from '../../vendor/livewire/livewire/dist/livewire.esm';
import '@fontsource/plus-jakarta-sans/latin-400.css';
import '@fontsource/plus-jakarta-sans/latin-500.css';
import '@fontsource/plus-jakarta-sans/latin-600.css';
import '@fontsource/plus-jakarta-sans/latin-700.css';
import '@fontsource/jetbrains-mono/latin-400.css';
import '@fontsource/jetbrains-mono/latin-500.css';
import '@fontsource/jetbrains-mono/latin-600.css';
import '../css/portfolio.css';
import registerAsk from '../../src/components/layout/ask-palette';
import { attendanceDesk } from '../../src/components/demos/hr-alpine.js';
import './home';
import './navigation';
import './hr';

import.meta.glob(
    [
        '../../src/assets/home/endpoint-assembly.webp',
        '../../src/data/diagrams/rendered/sys02-*.svg',
    ],
    {
        eager: true,
        query: '?url',
    },
);

registerAsk(Alpine);
Alpine.data('attendanceDesk', attendanceDesk);
Livewire.start();
