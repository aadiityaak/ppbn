import '../css/app.css';
import 'leaflet/dist/leaflet.css';
import { createInertiaApp } from '@inertiajs/react';

import { initTheme } from './lib/theme';

initTheme();

void createInertiaApp({
    serverHead: true,
    progress: {
        color: '#F53003',
    },
});
