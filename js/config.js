/* Shared configuration and constants. */
window.ClockApp = window.ClockApp || {};

(function (app) {
    'use strict';

    const STORAGE_PREFIX = 'flipclock:';

    const WEATHER = {
        city: 'Csorna,HU',
        apiKey: '999f84c7f5fb31dabe7ca36b796248ea',
        units: 'metric',
        lang: 'hu',
        refreshMs: 30 * 60 * 1000
    };

    const SCHEDULES = {
        default: {
            start: [[8, 0], [8, 55], [9, 50], [10, 50], [11, 45], [12, 40], [13, 30], [14, 20]],
            end: [[8, 45], [9, 40], [10, 35], [11, 35], [12, 30], [13, 25], [14, 15], [15, 5]]
        },
        short: {
            start: [[8, 0], [8, 40], [9, 20], [10, 0], [10, 40], [11, 20], [11, 55], [12, 30]],
            end: [[8, 30], [9, 10], [9, 50], [10, 30], [11, 10], [11, 50], [12, 25], [13, 0]]
        }
    };

    const DAY_NAMES = ['Vasárnap', 'Hétfő', 'Kedd', 'Szerda', 'Csütörtök', 'Péntek', 'Szombat'];

    app.config = {
        STORAGE_PREFIX,
        WEATHER,
        SCHEDULES,
        DAY_NAMES,
        DEFAULT_THEME: 'midnight',
        CLOCK_TICK_MS: 1000,
        DATE_TICK_MS: 60000
    };
})(window.ClockApp);
