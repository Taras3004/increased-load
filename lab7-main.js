document.addEventListener('DOMContentLoaded', () => {

    const playButton = document.getElementById('play-button');
    const logReportContainer = document.getElementById('log-report-container');

    // СТВОРЕННЯ UI

    const workLayer = document.createElement('div');
    workLayer.id = 'work-layer';
    document.body.appendChild(workLayer);

    const workArea = document.createElement('div');
    workArea.id = 'work-area';
    workLayer.appendChild(workArea);

    const controlsLayer = document.createElement('div');
    controlsLayer.id = 'controls-layer';
    controlsLayer.innerHTML = `
        <button id="close-button">Close</button>
        <span id="log-message-area"></span>
        <div id="game-controls">
            <button id="start-button">Start</button>
        </div>
    `;
    workArea.appendChild(controlsLayer);

    const animLayer = document.createElement('div');
    animLayer.id = 'anim-layer';
    animLayer.innerHTML = `
        <div class="anim-top-half"></div>
        <div class="anim-bottom-half"></div>
        <div id="circle1" class="circle"></div>
        <div id="circle2" class="circle"></div>
    `;
    workArea.appendChild(animLayer);

    const closeButton = document.getElementById('close-button');
    const logMessageArea = document.getElementById('log-message-area');
    const gameControls = document.getElementById('game-controls');
    const startButton = document.getElementById('start-button');
    const circle1 = document.getElementById('circle1');
    const circle2 = document.getElementById('circle2');

    // ЛОГІКА ЛОГУВАННЯ

    let eventCounter = 0;
    const LOG_KEY = 'lab7_event_log';

    function logEvent(message) {
        eventCounter++;
        const localTimestamp = new Date().toISOString();

        logMessageArea.textContent = `[${eventCounter}] ${message}`;
        logMessageArea.scrollTop = logMessageArea.scrollHeight;

        const eventData = {
            id: eventCounter,
            localTime: localTimestamp,
            message: message
        };

        sendToServer(eventData);

        saveToLocalStorage(eventData);
    }

    async function sendToServer(eventData) {
        try {
            await fetch('api/log_event.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(eventData)
            });
        } catch (error) {
            console.error('Error:', error);
        }
    }

    function saveToLocalStorage(eventData) {
        const log = JSON.parse(localStorage.getItem(LOG_KEY) || '[]');
        log.push(eventData);
        localStorage.setItem(LOG_KEY, JSON.stringify(log));
    }

    // ЛОГІКА КНОПОК UI

    playButton.addEventListener('click', () => {
        workLayer.style.display = 'flex';
        logReportContainer.innerHTML = '';
        logEvent('PLAY');[cite_start]
    });

    closeButton.addEventListener('click', async () => {
        workLayer.style.display = 'none';
        stopAnimation(); 
        logEvent('CLOSE');
        await showLogReport(); 
    });

    const onStartClick = () => {
        logEvent('START');
        const currentStartButton = document.getElementById('start-button');
        if (currentStartButton) {
            currentStartButton.disabled = true;
        }
        startAnimation();
    };

    const onReloadClick = () => {
        logEvent('RELOAD');

        gameControls.innerHTML = '<button id="start-button">Start</button>';

        document.getElementById('start-button').addEventListener('click', onStartClick);

        resetCircles();
    };

    function showReloadButton() {
        gameControls.innerHTML = '<button id="reload-button">Reload</button>';
        document.getElementById('reload-button').addEventListener('click', onReloadClick);
    }

    startButton.addEventListener('click', onStartClick);

    // ЛОГІКА АНІМАЦІЇ

    let animationFrameId = null;
    let circles = [
        { el: circle1, x: 0, y: 0, vx: 2, vy: 2, r: 10 },
        { el: circle2, x: 0, y: 0, vx: -2, vy: -2, r: 10 }
    ];

    function resetCircles() {
        const animWidth = animLayer.clientWidth;
        const animHeight = animLayer.clientHeight;
        const SPEED = 2;
        const c1 = circles[0];
        const c2 = circles[1];

        c1.x = Math.random() * (animWidth - c1.r * 2) + c1.r;
        c1.y = (Math.random() * 40) + c1.r;

        const angle1 = Math.random() * Math.PI;
        c1.vx = SPEED * Math.cos(angle1);
        c1.vy = Math.abs(SPEED * Math.sin(angle1));
        if (c1.vy === 0) c1.vy = SPEED;

        c1.el.style.transform = `translate(${c1.x - c1.r}px, ${c1.y - c1.r}px)`;

        c2.x = Math.random() * (animWidth - c2.r * 2) + c2.r;
        c2.y = animHeight - ((Math.random() * 40) + c2.r);

        const angle2 = Math.random() * Math.PI + Math.PI;
        c2.vx = SPEED * Math.cos(angle2);
        c2.vy = -Math.abs(SPEED * Math.sin(angle2));
        if (c2.vy === 0) c2.vy = -SPEED;

        c2.el.style.transform = `translate(${c2.x - c2.r}px, ${c2.y - c2.r}px)`;
    }

    function startAnimation() {
        if (!animationFrameId) {
            gameLoop();
        }
    }

    function stopAnimation() {
        if (animationFrameId) {
            cancelAnimationFrame(animationFrameId);
            animationFrameId = null;
        }
    }

    function gameLoop() {
        const animWidth = animLayer.clientWidth;
        const animHeight = animLayer.clientHeight;
        const midLine = animHeight / 2;

        circles.forEach(c => {
            c.x += c.vx;
            c.y += c.vy;

            if (c.x - c.r < 0 || c.x + c.r > animWidth) {
                c.vx *= -1;
                logEvent('Touched side wall'); //
            }
            if (c.y - c.r < 0 || c.y + c.r > animHeight) {
                c.vy *= -1;
                logEvent('Touched top/bottom wall');
            }

            c.el.style.transform = `translate(${c.x - c.r}px, ${c.y - c.r}px)`;
        });

        logEvent('Step');

        // НОВИЙ БЛОК: ЗІТКНЕННЯ КРУГІВ

        const c1 = circles[0];
        const c2 = circles[1];

        const dx = c2.x - c1.x;
        const dy = c2.y - c1.y;

        const distanceSquared = (dx * dx) + (dy * dy);

        const sumOfRadiiSquared = (c1.r + c2.r) * (c1.r + c2.r);

        if (distanceSquared <= sumOfRadiiSquared) {
            const temp_vx = c1.vx;
            c1.vx = c2.vx;
            c2.vx = temp_vx;

            const temp_vy = c1.vy;
            c1.vy = c2.vy;
            c2.vy = temp_vy;

            logEvent('Circles touched each other'); 
        }

        // ПЕРЕВІРКА УМОВИ ЗУПИНКИ

        const c1_bottom_edge = c1.y + c1.r;
        const c1_top_edge = c1.y - c1.r;
        const c2_bottom_edge = c2.y + c2.r;
        const c2_top_edge = c2.y - c2.r;

        const both_on_top = (c1_bottom_edge < midLine) && (c2_bottom_edge < midLine);
        const both_on_bottom = (c1_top_edge > midLine) && (c2_top_edge > midLine);

        if (both_on_top || both_on_bottom) {
            logEvent('Animation stopped');
            stopAnimation();
            showReloadButton();
        } else {
            animationFrameId = requestAnimationFrame(gameLoop);
        }
    }

    resetCircles();

    // ЛОГІКА ЗВІТУ

    async function showLogReport() {
        logReportContainer.innerHTML = '<h4>Logging report</h4>';

        try {
            const response = await fetch('api/get_logs.php');
            const serverData = await response.json();
            const serverLogs = serverData.logs.split('\n').filter(Boolean);

            const localLogs = JSON.parse(localStorage.getItem(LOG_KEY) || '[]');

            let tableHTML = `
                <table>
                    <thead>
                        <tr>
                            <th>#</th>
                            <th>1 (Server)</th>
                            <th>2 (LocalStorage)</th>
                        </tr>
                    </thead>
                    <tbody>
            `;

            localLogs.forEach((localLog, index) => {
                const serverLog = serverLogs[index] || 'No data';
                tableHTML += `
                    <tr>
                        <td>${localLog.id}</td>
                        <td>${serverLog}</td>
                        <td>[Local Time: ${localLog.localTime}] ${localLog.message}</td>
                    </tr>
                `;
            });

            tableHTML += '</tbody></table>';
            logReportContainer.innerHTML = tableHTML;

            localStorage.removeItem(LOG_KEY);

        } catch (error) {
            console.error('Error:', error);
            logReportContainer.innerHTML = '<p style="color: red;">Data was not been loaded.</p>';
        }
    }
});