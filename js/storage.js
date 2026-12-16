/* Thin, namespaced wrapper around localStorage that never throws. */
window.ClockApp = window.ClockApp || {};

(function (app) {
    'use strict';

    const PREFIX = app.config.STORAGE_PREFIX;

    function get(key, fallback) {
        try {
            const raw = localStorage.getItem(PREFIX + key);
            if (raw === null) return fallback;
            return JSON.parse(raw);
        } catch (e) {
            return fallback;
        }
    }

    function set(key, value) {
        try {
            localStorage.setItem(PREFIX + key, JSON.stringify(value));
            return true;
        } catch (e) {
            return false;
        }
    }

    function remove(key) {
        try {
            localStorage.removeItem(PREFIX + key);
        } catch (e) { /* ignore */ }
    }

    app.storage = { get, set, remove };
})(window.ClockApp);
