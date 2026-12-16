/* Bell schedule (csengetési rend): state, countdown and settings UI. */
window.ClockApp = window.ClockApp || {};

(function (app) {
    'use strict';

    const { SCHEDULES } = app.config;
    const STORAGE_KEYS = { start: 'becsengetes', end: 'kicsengetes' };

    function clone(schedule) {
        return {
            start: schedule.start.map(pair => pair.slice()),
            end: schedule.end.map(pair => pair.slice())
        };
    }

    function toSeconds(pair) {
        return pair[0] * 3600 + pair[1] * 60;
    }

    function formatTime(pair) {
        return `${String(pair[0]).padStart(2, '0')}:${String(pair[1]).padStart(2, '0')}`;
    }

    function load() {
        const start = app.storage.get(STORAGE_KEYS.start, null);
        const end = app.storage.get(STORAGE_KEYS.end, null);
        if (Array.isArray(start) && Array.isArray(end) && start.length === end.length && start.length > 0) {
            return { start, end };
        }
        return clone(SCHEDULES.default);
    }

    let schedule = load();
    let lastWarningSecond = -1;

    function save() {
        app.storage.set(STORAGE_KEYS.start, schedule.start);
        app.storage.set(STORAGE_KEYS.end, schedule.end);
    }

    /* Returns { kind: 'class' | 'break' | 'before' | 'after', text, nextClass, target } */
    function evaluate(now) {
        const total = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
        const { start, end } = schedule;
        const firstStart = toSeconds(start[0]);
        const lastEnd = toSeconds(end[end.length - 1]);

        if (total < firstStart) {
            return { kind: 'before', text: 'Kezdésig:', nextClass: 'Következő: 1. óra', target: firstStart };
        }

        for (let i = 0; i < start.length; i++) {
            const classStart = toSeconds(start[i]);
            const classEnd = toSeconds(end[i]);

            if (total >= classStart && total < classEnd) {
                const nextClass = i + 1 < start.length ? `Következő: ${i + 2}. óra` : 'Utolsó óra';
                return { kind: 'class', text: 'Óra vége:', nextClass, target: classEnd };
            }

            if (i + 1 < start.length) {
                const nextStart = toSeconds(start[i + 1]);
                if (total >= classEnd && total < nextStart) {
                    return { kind: 'break', text: 'Szünet vége:', nextClass: `Következő: ${i + 2}.óra`, target: nextStart };
                }
            }
        }

        if (total >= lastEnd) {
            return { kind: 'after', text: 'Tanítás vége', nextClass: '', target: -1 };
        }
        return { kind: 'none', text: '', nextClass: '', target: -1 };
    }

    function update(now) {
        const current = now || new Date();
        const state = evaluate(current);
        const timeOnly = app.settings.get('timeOnly');

        if (!timeOnly) {
            app.themes.setMode(state.kind === 'class' ? 'class' : state.kind === 'break' || state.kind === 'before' ? 'break' : 'normal');
        }

        const countdownEl = document.getElementById('countdown');
        const nextEl = document.getElementById('nextClass');
        if (timeOnly) return;

        if (state.target !== -1) {
            const diff = state.target - (current.getHours() * 3600 + current.getMinutes() * 60 + current.getSeconds());
            const m = Math.floor(diff / 60);
            const s = diff % 60;
            countdownEl.textContent = `${state.text} ${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
            nextEl.textContent = state.nextClass;

            if (diff <= 5 && diff > 0 && state.kind !== 'before' && lastWarningSecond !== diff) {
                lastWarningSecond = diff;
                app.audio.playWarning();
            } else if (diff > 5) {
                lastWarningSecond = -1;
            }
        } else {
            countdownEl.textContent = state.kind === 'after' ? 'Tanítás vége' : '';
            nextEl.textContent = '';
        }
    }

    /* ---------- Settings UI ---------- */

    function renderList() {
        const list = document.getElementById('scheduleList');
        list.innerHTML = '';
        schedule.start.forEach((startPair, i) => {
            const endPair = schedule.end[i] || [0, 0];
            const row = document.createElement('div');
            row.className = 'schedule-row';
            row.innerHTML = `
                <span style="width: 60px;">${i + 1}. óra</span>
                <input type="time" value="${formatTime(startPair)}" class="start-time">
                <span>-</span>
                <input type="time" value="${formatTime(endPair)}" class="end-time">
                <button type="button" class="btn btn-danger btn-sm" data-action="remove" data-index="${i}">×</button>
            `;
            list.appendChild(row);
        });
    }

    function addPeriod() {
        schedule.start.push([0, 0]);
        schedule.end.push([0, 0]);
        renderList();
    }

    function removePeriod(index) {
        schedule.start.splice(index, 1);
        schedule.end.splice(index, 1);
        renderList();
    }

    function saveFromForm() {
        const starts = [];
        const ends = [];
        document.querySelectorAll('#scheduleList .schedule-row').forEach(row => {
            starts.push(row.querySelector('.start-time').value.split(':').map(Number));
            ends.push(row.querySelector('.end-time').value.split(':').map(Number));
        });
        if (starts.length === 0) return;
        schedule = { start: starts, end: ends };
        save();
        app.clock.updateClock();
    }

    function applyPreset(name) {
        schedule = clone(SCHEDULES[name]);
        renderList();
    }

    function reset() {
        applyPreset('default');
    }

    function setShort() {
        applyPreset('short');
    }

    document.addEventListener('click', event => {
        const btn = event.target.closest('#scheduleList [data-action="remove"]');
        if (btn) removePeriod(Number(btn.dataset.index));
    });

    app.schedule = {
        update,
        renderList,
        addPeriod,
        saveFromForm,
        reset,
        setShort,
        evaluate
    };
})(window.ClockApp);
