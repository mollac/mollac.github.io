/* Theme registry, switching and persistence.
   The actual colours live in css/style.css under :root[data-theme="<id>"]. */
window.ClockApp = window.ClockApp || {};

(function (app) {
    'use strict';

    const THEMES = [
        /* --- 5 sötét téma --- */
        {
            id: 'midnight',
            name: 'Midnight',
            kind: 'Sötét',
            swatches: ['#2a2a2a', '#8fce62', '#ffffff']
        },
        {
            id: 'wisteria',
            name: 'Wisteria',
            kind: 'Sötét pasztell',
            swatches: ['#2a2438', '#4b4266', '#c9b8f0']
        },
        {
            id: 'fenyves',
            name: 'Fenyves',
            kind: 'Sötét',
            swatches: ['#161b19', '#6c766c', '#b3202f']
        },
        {
            id: 'jegkorona',
            name: 'Jégkorona',
            kind: 'Sötét',
            swatches: ['#0b1d26', '#2d4a58', '#8ec4b8']
        },
        {
            id: 'terra',
            name: 'Terra',
            kind: 'Sötét',
            swatches: ['#24130f', '#5a2a1f', '#d99a3d']
        },
        /* --- 5 világos téma --- */
        {
            id: 'blossom',
            name: 'Blossom',
            kind: 'Világos pasztell',
            swatches: ['#fdeef2', '#efd7e0', '#c98aa0']
        },
        {
            id: 'sosavany',
            name: 'Sósavany',
            kind: 'Világos',
            swatches: ['#f6efe2', '#e3d6c2', '#2f8f83']
        },
        {
            id: 'oszi',
            name: 'Őszi',
            kind: 'Világos',
            swatches: ['#f7e9d6', '#d9a066', '#2e5a6e']
        },
        {
            id: 'mint',
            name: 'Mint',
            kind: 'Világos pasztell',
            swatches: ['#e8f6f0', '#d3ebdf', '#6fb8a0']
        },
        {
            id: 'karacsony',
            name: 'Karácsony',
            kind: 'Világos',
            swatches: ['#fdf1e7', '#e8b59b', '#c8343a']
        }
    ];

    const KEYS = {
        theme: 'theme'
    };

    const listeners = [];
    let current = app.config.DEFAULT_THEME;

    function normalize(id) {
        return THEMES.some(t => t.id === id) ? id : null;
    }

    function getSaved() {
        return normalize(app.storage.get(KEYS.theme, app.config.DEFAULT_THEME));
    }

    /* mode: 'normal' | 'class' | 'break' – the colouring of the page body. */
    function apply(id) {
        const themeId = normalize(id) || app.config.DEFAULT_THEME;
        current = themeId;
        document.documentElement.setAttribute('data-theme', themeId);
        listeners.forEach(fn => fn(themeId));
    }

    /* Background tint depending on the current schedule state. */
    function setMode(mode) {
        const background = mode === 'class'
            ? 'var(--bg-class)'
            : mode === 'break'
                ? 'var(--bg-break)'
                : 'var(--bg-gradient)';
        // Set the shorthand gradient, then re-apply the solid fallback colour
        // (the `background` shorthand resets background-color).
        const fallback = mode === 'normal' ? 'var(--bg-color)' : 'var(--bg-tint)';
        document.body.style.background = background;
        document.body.style.backgroundColor = fallback;
    }

    function set(id) {
        const normalized = normalize(id);
        if (!normalized) return false;
        app.storage.set(KEYS.theme, normalized);
        apply(normalized);
        return true;
    }

    function cycle() {
        const index = THEMES.findIndex(t => t.id === current);
        return THEMES[(index + 1) % THEMES.length].id;
    }

    function onChange(fn) {
        listeners.push(fn);
    }

    function buildPicker(container) {
        container.innerHTML = '';
        THEMES.forEach(theme => {
            const option = document.createElement('button');
            option.type = 'button';
            option.className = 'theme-option';
            option.dataset.theme = theme.id;
            option.setAttribute('role', 'radio');
            option.setAttribute('aria-checked', String(theme.id === current));

            const swatches = document.createElement('span');
            swatches.className = 'theme-swatches';
            theme.swatches.forEach(color => {
                const dot = document.createElement('span');
                dot.className = 'theme-swatch';
                dot.style.background = color;
                swatches.appendChild(dot);
            });

            const name = document.createElement('span');
            name.className = 'theme-name';
            name.textContent = theme.name;

            const kind = document.createElement('span');
            kind.className = 'theme-kind';
            kind.textContent = theme.kind;

            option.append(swatches, name, kind);
            option.addEventListener('click', () => {
                app.themes.set(theme.id);
            });
            container.appendChild(option);
        });
    }

    function syncPicker(container) {
        container.querySelectorAll('.theme-option').forEach(option => {
            option.setAttribute('aria-checked', String(option.dataset.theme === current));
        });
    }

    app.themes = {
        THEMES,
        get current() { return current; },
        getSaved,
        apply,
        setMode,
        set,
        cycle,
        onChange,
        buildPicker,
        syncPicker
    };
})(window.ClockApp);
