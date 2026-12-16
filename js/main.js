/* Entry point: wires up the UI and starts the clocks. */
(function (app) {
    'use strict';

    const $ = id => document.getElementById(id);

    function initFullscreen() {
        const btn = $('fullscreenBtn');
        btn.addEventListener('click', () => {
            if (!document.fullscreenElement) {
                document.documentElement.requestFullscreen().catch(err => {
                    console.log(`Hiba a teljes képernyőre váltáskor: ${err.message}`);
                });
            } else {
                document.exitFullscreen();
            }
        });
        document.addEventListener('fullscreenchange', () => {
            btn.textContent = document.fullscreenElement ? '❌' : '⛶';
        });
    }

    function initClockMode() {
        $('clockModeBtn').addEventListener('click', () => {
            app.clock.setAnalogMode(!app.clock.isAnalog());
        });
    }

    function initThemePicker() {
        const overlay = $('themeOverlay');
        const grid = $('themeGrid');

        app.themes.buildPicker(grid);
        app.themes.onChange(() => app.themes.syncPicker(grid));

        const open = () => {
            app.themes.syncPicker(grid);
            overlay.style.display = 'flex';
        };
        const close = () => { overlay.style.display = 'none'; };

        $('themeBtn').addEventListener('click', open);
        $('themeCloseBtn').addEventListener('click', close);
        overlay.addEventListener('click', event => {
            if (event.target === overlay) close();
        });

        // Quick cycle with the T key (ignored while typing).
        document.addEventListener('keydown', event => {
            if (event.key.toLowerCase() !== 't' || event.ctrlKey || event.metaKey || event.altKey) return;
            const tag = (event.target.tagName || '').toLowerCase();
            if (tag === 'input' || tag === 'textarea' || event.target.isContentEditable) return;
            app.themes.set(app.themes.cycle());
        });
    }

    function initSettings() {
        const overlay = $('settingsOverlay');
        const soundToggle = $('analogSoundToggle');
        const timeOnlyToggle = $('timeOnlyToggle');

        $('settingsBtn').addEventListener('click', () => {
            app.schedule.renderList();
            soundToggle.checked = app.settings.get('analogSound');
            timeOnlyToggle.checked = app.settings.get('timeOnly');
            overlay.style.display = 'flex';
        });
        const close = () => { overlay.style.display = 'none'; };
        $('settingsCloseBtn').addEventListener('click', close);
        $('settingsHiddenCloseBtn').addEventListener('click', close);
        overlay.addEventListener('click', event => {
            if (event.target === overlay) overlay.style.display = 'none';
        });

        soundToggle.addEventListener('change', () => {
            app.settings.set('analogSound', soundToggle.checked);
            if (soundToggle.checked) app.audio.unlock();
        });
        timeOnlyToggle.addEventListener('change', () => {
            app.settings.set('timeOnly', timeOnlyToggle.checked);
            app.settings.applyTimeOnlyMode();
        });

        $('addPeriodBtn').addEventListener('click', app.schedule.addPeriod);
        $('saveSettingsBtn').addEventListener('click', () => {
            app.schedule.saveFromForm();
            overlay.style.display = 'none';
        });
        $('shortScheduleBtn').addEventListener('click', () => {
            if (confirm('Biztosan átváltasz a rövidített csengetési rendre?')) app.schedule.setShort();
        });
        $('resetScheduleBtn').addEventListener('click', () => {
            if (confirm('Biztosan visszaállítod az alapértelmezett csengetési rendet?')) app.schedule.reset();
        });
    }

    function init() {
        // Saved theme is applied before anything else so there is no flash.
        app.themes.apply(app.themes.getSaved());

        app.clock.buildAnalogFace();
        app.clock.setAnalogMode(false);
        app.settings.applyTimeOnlyMode();

        initFullscreen();
        initClockMode();
        initThemePicker();
        initSettings();

        setInterval(() => app.clock.updateClock(), app.config.CLOCK_TICK_MS);
        setInterval(() => app.clock.updateDate(), app.config.DATE_TICK_MS);
        setInterval(() => app.weather.update(), app.config.WEATHER.refreshMs);

        app.clock.updateClock();
        app.clock.updateDate();
        app.weather.update();
    }

    document.addEventListener('DOMContentLoaded', init);
})(window.ClockApp);
