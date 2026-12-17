/* Flip clock, analog clock and date/nameday display. */
window.ClockApp = window.ClockApp || {};

(function (app) {
    'use strict';

    const FLIP_IDS = ['hour1', 'hour2', 'min1', 'min2'];
    let prevDigits = ['0', '0', '0', '0'];
    let isAnalog = false;

    /* ---------- Flip clock ----------
       Every .flip-card has four layers:
       - .flip-half.top    : the statics top half (OLD digit until old leaf is gone,
                             then the NEW digit's top half shows underneath)
       - .flip-half.bottom : the OLD digit's bottom half until the new leaf lands
       - .flip-leaf.old    : the OLD digit's top half, folds down around the split line
       - .flip-leaf.new    : the NEW digit's bottom half, unfolds from the split line
       Every layer shows exactly one digit; the static halves switch right when
       the leaf covering them is gone, so nothing ever shows a mix of two digits. */

    function flipDigit(unit, next) {
        const card = unit.querySelector('.flip-card');
        const topNum = card.querySelector('.flip-half.top .flip-num');
        const bottomNum = card.querySelector('.flip-half.bottom .flip-num');
        const oldNum = card.querySelector('.flip-leaf.old .flip-num');
        const newNum = card.querySelector('.flip-leaf.new .flip-num');
        const oldLeaf = card.querySelector('.flip-leaf.old');
        const newLeaf = card.querySelector('.flip-leaf.new');
        // While idle all four layers show the same digit, so the current value
        // can be read from any of them.
        const prev = bottomNum.textContent.trim();
        const value = String(next).trim();
        if (value === prev) return;

        // Cancel a running animation: drop its listeners and snap back to the old digit.
        if (card._flipEnds) {
            oldLeaf.removeEventListener('animationend', card._flipEnds.old);
            newLeaf.removeEventListener('animationend', card._flipEnds.new);
            card._flipEnds = null;
        }
        card.classList.remove('flipping');
        card.classList.add('static');
        oldNum.textContent = prev;
        topNum.textContent = prev;
        bottomNum.textContent = prev;

        void card.offsetWidth; // force reflow so the animations restart

        // All static layers still show the OLD digit; the moving leaves carry the
        // new top / bottom. When the old leaf is gone (0.30 s, it stands edge-on at
        // the split line) the static top half switches to the new digit, and when
        // the new leaf lands (another 0.30 s) the static bottom half does the same.
        newNum.textContent = value;
        card.classList.remove('static');
        card.classList.add('flipping');

        const onOldEnd = event => {
            if (event.target !== oldLeaf || event.animationName !== 'flip-old') return;
            oldLeaf.removeEventListener('animationend', onOldEnd);
            topNum.textContent = value;
        };
        const onNewEnd = event => {
            if (event.target !== newLeaf || event.animationName !== 'flip-new') return;
            newLeaf.removeEventListener('animationend', onNewEnd);
            bottomNum.textContent = value;
            card._flipEnds = null;
            card.classList.remove('flipping');
            card.classList.add('static');
        };
        card._flipEnds = { old: onOldEnd, new: onNewEnd };
        oldLeaf.addEventListener('animationend', onOldEnd);
        newLeaf.addEventListener('animationend', onNewEnd);
    }

    function updateFlipClock(now) {
        const h = String(now.getHours()).padStart(2, '0');
        const m = String(now.getMinutes()).padStart(2, '0');
        const digits = [h[0], h[1], m[0], m[1]];

        digits.forEach((digit, i) => {
            if (digit === prevDigits[i]) return;
            const unit = document.getElementById(FLIP_IDS[i]);
            if (unit) flipDigit(unit, digit);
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
