/* WebAudio tick / warning sounds. */
window.ClockApp = window.ClockApp || {};

(function (app) {
    'use strict';

    let ctx = null;

    function ensureContext() {
        if (!ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return null;
            ctx = new AudioCtx();
        }
        if (ctx.state === 'suspended') {
            ctx.resume().catch(() => { });
        }
        return ctx;
    }

    function beep(startFreq, endFreq, duration, volume) {
        const audio = ensureContext();
        if (!audio) return;
        try {
            const t = audio.currentTime;
            const osc = audio.createOscillator();
            const gain = audio.createGain();
            osc.connect(gain);
            gain.connect(audio.destination);

            osc.frequency.setValueAtTime(startFreq, t);
            osc.frequency.exponentialRampToValueAtTime(endFreq, t + duration);

            gain.gain.setValueAtTime(volume, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + duration);

            osc.start(t);
            osc.stop(t + duration);
        } catch (e) {
            console.error('Audio error', e);
        }
    }

    app.audio = {
        unlock: ensureContext,
        playTick() {
            const isTick = new Date().getSeconds() % 2 === 0;
            beep(isTick ? 800 : 600, 100, 0.03, 0.05);
        },
        playWarning() {
            beep(1200, 800, 0.1, 0.1);
        }
    };
})(window.ClockApp);
