/* Persistent display settings (analog sound, time-only mode, etc.). */
window.ClockApp = window.ClockApp || {};

(function (app) {
    'use strict';

    const DEFAULTS = {
        analogSound: false,
        timeOnly: false
    };

    const state = {
        analogSound: app.storage.get('analogSoundEnabled', DEFAULTS.analogSound) === true,
        timeOnly: app.storage.get('timeOnlyMode', DEFAULTS.timeOnly) === true
    };

    function get(key) {
        return state[key];
    }

    function set(key, value) {
        if (!(key in state)) return;
        state[key] = value;

        const storageKey = key === 'analogSound' ? 'analogSoundEnabled' : 'timeOnlyMode';
        app.storage.set(storageKey, value);
    }

    function applyTimeOnlyMode() {
        const enabled = state.timeOnly;
        document.getElementById('scheduleSection').style.display = enabled ? 'none' : 'block';
        document.getElementById('scheduleHiddenClose').style.display = enabled ? 'flex' : 'none';
        document.getElementById('countdown').style.display = enabled ? 'none' : '';
        document.getElementById('nextClass').style.display = enabled ? 'none' : '';

        if (app.schedule) {
            app.schedule.update();
        } else {
            app.themes.setMode('normal');
        }
    }

    app.settings = {
        get,
        set,
        applyTimeOnlyMode
    };
})(window.ClockApp);
