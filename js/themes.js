/* Theme registry, switching and persistence.
   The actual colours live in css/style.css under :root[data-theme="<id>"]. */
window.ClockApp = window.ClockApp || {};

(function (app) {
    'use strict';

    const THEMES = [
        {
            id: 'midnight',
            name: 'Midnight',
            kind: 'Sötét',
            swatches: ['#2a2a2a', '#4a4a4a', '#8fce62']
        },
        {
            id: 'wisteria',
            name: 'Wisteria',
            kind: 'Sötét pasztell',
            swatches: ['#2a2438', '#4b4266', '#c9b8f0']
        },
        {
            id: 'sea',
            name: 'Sea',
            kind: 'Sötét pasztell',
            swatches: ['#1f313a', '#3b5563', '#9fd8d3']
        },
        {
            id: 'blossom',
            name: 'Blossom',
            kind: 'Világos pasztell',
            swatches: ['#fdeef2', '#efd7e0', '#c98aa0']
        },
        {
            id: 'mint',
            name: 'Mint',
            kind: 'Világos pasztell',
            swatches: ['#e8f6f0', '#d3ebdf', '#6fb8a0']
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
