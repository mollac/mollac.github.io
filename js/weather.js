/* Weather widget: fetches current weather and renders an animated SVG icon. */
window.ClockApp = window.ClockApp || {};

(function (app) {
    'use strict';

    function buildIcon(id) {
        const sun = `<g><circle cx="32" cy="32" r="12" fill="#ffeb3b"><animateTransform attributeName="transform" type="scale" values="1;1.1;1" dur="3s" repeatCount="indefinite"/></circle><g stroke="#ffeb3b" stroke-width="3" stroke-linecap="round"><line x1="32" y1="8" x2="32" y2="2"/><line x1="32" y1="62" x2="32" y2="56"/><line x1="8" y1="32" x2="2" y2="32"/><line x1="62" y1="32" x2="56" y2="32"/><line x1="15" y1="15" x2="11" y2="11"/><line x1="53" y1="53" x2="49" y2="49"/><line x1="15" y1="49" x2="11" y2="53"/><line x1="53" y1="15" x2="49" y2="11"/><animateTransform attributeName="transform" type="rotate" from="0 32 32" to="360 32 32" dur="20s" repeatCount="indefinite"/></g></g>`;
        const cloud = `<path d="M46 24c0-6.6-5.4-12-12-12-5.3 0-9.8 3.4-11.4 8.1C21.5 19.7 20.3 19.5 19 19.5c-5.5 0-10 4.5-10 10 0 .4 0 .8.1 1.2C4.9 32.3 2 36.3 2 41c0 5.5 4.5 10 10 10h34c6.6 0 12-5.4 12-12 0-6.2-4.7-11.3-10.8-11.9.5-1.9.8-3.9.8-6.1z" fill="#e0e0e0"><animateTransform attributeName="transform" type="translate" values="0 0; 0 -2; 0 0" dur="3s" repeatCount="indefinite"/></path>`;
        const rain = `<g stroke="#4fc3f7" stroke-width="2" stroke-linecap="round"><line x1="20" y1="45" x2="16" y2="52"><animate attributeName="y1" values="45;48;45" dur="1s" repeatCount="indefinite"/><animate attributeName="y2" values="52;55;52" dur="1s" repeatCount="indefinite"/></line><line x1="32" y1="45" x2="28" y2="52"><animate attributeName="y1" values="45;48;45" dur="1s" begin="0.3s" repeatCount="indefinite"/><animate attributeName="y2" values="52;55;52" dur="1s" begin="0.3s" repeatCount="indefinite"/></line><line x1="44" y1="45" x2="40" y2="52"><animate attributeName="y1" values="45;48;45" dur="1s" begin="0.6s" repeatCount="indefinite"/><animate attributeName="y2" values="52;55;52" dur="1s" begin="0.6s" repeatCount="indefinite"/></line></g>`;
        const snow = `<g fill="#fff"><circle cx="20" cy="48" r="2"><animate attributeName="cy" values="45;55" dur="2s" repeatCount="indefinite"/></circle><circle cx="32" cy="48" r="2"><animate attributeName="cy" values="45;55" dur="2s" begin="0.6s" repeatCount="indefinite"/></circle><circle cx="44" cy="48" r="2"><animate attributeName="cy" values="45;55" dur="2s" begin="1.2s" repeatCount="indefinite"/></circle></g>`;
        const thunder = `<path d="M30 36 L24 48 L30 48 L26 60 L38 46 L32 46 L36 36 Z" fill="#ffeb3b"><animate attributeName="opacity" values="1;0;1;0;1" dur="2s" repeatCount="indefinite"/></path>`;
        const mist = `<g stroke="#bdbdbd" stroke-width="2" stroke-linecap="round"><line x1="10" y1="25" x2="54" y2="25"><animate attributeName="x1" values="10;15;10" dur="5s" repeatCount="indefinite"/><animate attributeName="x2" values="54;49;54" dur="5s" repeatCount="indefinite"/></line><line x1="15" y1="35" x2="49" y2="35"><animate attributeName="x1" values="15;10;15" dur="4s" repeatCount="indefinite"/><animate attributeName="x2" values="49;54;49" dur="4s" repeatCount="indefinite"/></line><line x1="10" y1="45" x2="54" y2="45"><animate attributeName="x1" values="10;15;10" dur="6s" repeatCount="indefinite"/><animate attributeName="x2" values="54;49;54" dur="6s" repeatCount="indefinite"/></line></g>`;

        let content = '';
        if (id >= 200 && id < 300) content = cloud + thunder;
        else if (id >= 300 && id < 600) content = cloud + rain;
        else if (id >= 600 && id < 700) content = cloud + snow;
        else if (id >= 700 && id < 800) content = mist;
        else if (id === 800) content = sun;
        else if (id === 801) content = `<g transform="translate(8, -8) scale(0.8)">${sun}</g><g transform="translate(0, 10)">${cloud}</g>`;
        else content = cloud;

        return `<svg viewBox="0 0 64 64" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">${content}</svg>`;
    }

    function setDisplay(iconHtml, temperatureText) {
        document.getElementById('weatherIcon').innerHTML = iconHtml;
        document.getElementById('temperature').textContent = temperatureText;
    }

    async function update() {
        const cfg = app.config.WEATHER;
        const apiUrl = `https://api.openweathermap.org/data/2.5/weather?q=${cfg.city}&appid=${cfg.apiKey}&units=${cfg.units}&lang=${cfg.lang}`;

        try {
            const response = await fetch(apiUrl);
            if (!response.ok) throw new Error('API hiba');

            const data = await response.json();
            if (data.main && data.weather) {
                const temp = Math.round(data.main.temp);
                setDisplay(buildIcon(data.weather[0].id), `${temp}°C`);
            } else {
                setDisplay('❓', 'N/A');
            }
        } catch (error) {
            console.error('Időjárás betöltési hiba:', error);
            setDisplay('⚠️', 'Hiba');
        }
    }

    app.weather = { update, buildIcon };
})(window.ClockApp);
