/* Flip clock, analog clock and date/nameday display. */
window.ClockApp = window.ClockApp || {};

(function (app) {
    'use strict';

    const FLIP_IDS = ['hour1', 'hour2', 'min1', 'min2'];
    let prevDigits = ['0', '0', '0', '0'];
    let isAnalog = false;

    /* ---------- Flip clock ---------- */

    function updateFlipClock(now) {
        const h = String(now.getHours()).padStart(2, '0');
        const m = String(now.getMinutes()).padStart(2, '0');
        const digits = [h[0], h[1], m[0], m[1]];

        digits.forEach((digit, i) => {
            if (digit === prevDigits[i]) return;
            const el = document.getElementById(FLIP_IDS[i]);
            el.style.animation = 'none';
            setTimeout(() => {
                el.textContent = digit;
                el.style.animation = 'flip 0.6s ease-in-out';
            }, 10);
        });

        prevDigits = digits;
    }

    /* ---------- Analog clock ---------- */

    function buildAnalogFace() {
        const clock = document.getElementById('analogClock');
        for (let i = 0; i < 60; i++) {
            const marker = document.createElement('div');
            marker.className = i % 5 === 0 ? 'marker hour' : 'marker minute';
            marker.style.transform = `rotate(${i * 6}deg)`;
            clock.appendChild(marker);
        }
        for (let i = 1; i <= 12; i++) {
            const number = document.createElement('div');
            number.className = 'clock-number';
            number.textContent = i;
            const angle = ((i * 30) - 90) * (Math.PI / 180);
            const radius = 42;
            number.style.left = `${50 + (radius * Math.cos(angle))}%`;
            number.style.top = `${50 + (radius * Math.sin(angle))}%`;
            clock.appendChild(number);
        }
    }

    function updateAnalogClock(now) {
        const seconds = now.getSeconds();
        const minutes = now.getMinutes();
        const hours = now.getHours();

        const secDeg = (seconds / 60) * 360;
        const minDeg = ((minutes / 60) * 360) + ((seconds / 60) * 6);
        const hourDeg = ((hours / 12) * 360) + ((minutes / 60) * 30);

        document.getElementById('analogSec').style.transform = `translateX(-50%) rotate(${secDeg}deg)`;
        document.getElementById('analogMin').style.transform = `translateX(-50%) rotate(${minDeg}deg)`;
        document.getElementById('analogHour').style.transform = `translateX(-50%) rotate(${hourDeg}deg)`;
    }

    function setAnalogMode(enabled) {
        isAnalog = enabled;
        document.getElementById('flipClockWrapper').style.display = enabled ? 'none' : 'block';
        document.getElementById('analogClockWrapper').style.display = enabled ? 'flex' : 'none';
        document.getElementById('clockModeBtn').textContent = enabled ? '🔢' : '🕒';
    }

    /* ---------- Date & nameday ---------- */

    function getWeekNumber(date) {
        const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
        d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
        const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
        return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
    }

    function updateDate() {
        const now = new Date();
        const weekNum = getWeekNumber(now);
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');

        document.getElementById('dateInfo').textContent = `${now.getFullYear()}.${month}.${day}. H:${weekNum}`;
        document.getElementById('dayNameInfo').textContent = app.config.DAY_NAMES[now.getDay()];
        document.getElementById('nameDay').textContent = namedays[`${month}-${day}`] || '';
    }

    /* ---------- Tick ---------- */

    function updateClock() {
        const now = new Date();
        updateFlipClock(now);
        updateAnalogClock(now);
        if (app.schedule) app.schedule.update(now);
        if (isAnalog && app.settings.get('analogSound')) app.audio.playTick();
    }

    app.clock = {
        buildAnalogFace,
        setAnalogMode,
        isAnalog: () => isAnalog,
        updateClock,
        updateDate
    };
})(window.ClockApp);
