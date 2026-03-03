// ==UserScript==
// @name         FB Auto Unfriend — Pro Edition
// @namespace    http://tampermonkey.net/
// @version      4.0
// @description  Smart, safe, and fully customizable auto-unfriend script with premium GUI, anti-ban engine, session limits, and real-time stats.
// @author       Mohamed Gomaa
// @copyright    2026 Mohamed Gomaa
// @match        https://www.facebook.com/*/friends*
// @match        https://www.facebook.com/friends/*
// @grant        none
// ==/UserScript==

(function () {
    'use strict';

    // ─── State ────────────────────────────────────────────────────────────────
    let running        = false;
    let count          = 0;
    let sessionStart   = null;
    let timerInterval  = null;
    let batchCount     = 0;
    let guiMinimized   = false;

    // ─── Helpers ──────────────────────────────────────────────────────────────
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const $  = id => document.getElementById(id);
    const getVal = (id, fallback) => parseInt($(id)?.value) || fallback;

    async function antiBanSleep() {
        const min = getVal('fu-min', 3);
        const max = getVal('fu-max', 8);
        const lo  = Math.min(min, max);
        const hi  = Math.max(min, max);
        const ms  = Math.floor(Math.random() * (hi - lo + 1) + lo) * 1000;

        // Inject a progress bar countdown
        updateStatus(`Cooling down — ${ms / 1000}s`, 'var(--fu-warn)');
        const bar = $('fu-progress-bar');
        if (bar) {
            bar.style.transition = 'none';
            bar.style.width = '100%';
            await sleep(50);
            bar.style.transition = `width ${ms}ms linear`;
            bar.style.width = '0%';
        }
        await sleep(ms);
    }

    async function batchPauseSleep() {
        const batchSize   = getVal('fu-batch', 20);
        const batchPause  = getVal('fu-bpause', 60);
        if (batchSize > 0 && batchCount >= batchSize) {
            batchCount = 0;
            const ms = batchPause * 1000;
            updateStatus(`Batch pause — ${batchPause}s`, 'var(--fu-accent)');
            for (let i = batchPause; i > 0; i--) {
                if (!running) return;
                updateStatus(`Batch pause — ${i}s remaining`, 'var(--fu-accent)');
                await sleep(1000);
            }
        }
    }

    function updateStatus(text, color = 'var(--fu-muted)') {
        const el = $('fu-status');
        if (el) { el.textContent = text; el.style.color = color; }
    }

    function updateTimer() {
        if (!sessionStart) return;
        const secs = Math.floor((Date.now() - sessionStart) / 1000);
        const m = String(Math.floor(secs / 60)).padStart(2, '0');
        const s = String(secs % 60).padStart(2, '0');
        const el = $('fu-timer');
        if (el) el.textContent = `${m}:${s}`;
    }

    // ─── Core Logic ───────────────────────────────────────────────────────────
    function getFriendButtons() {
        const root = document.querySelector('[role="main"]') || document.body;
        const selectors = [
            '[aria-label="Friends"]',
            '[aria-label="الأصدقاء"]',
            '[aria-label="Amis"]',
            '[aria-label="More"]',
            '[aria-label="More options"]',
            '[aria-label="خيارات إضافية"]',
            '[aria-label="المزيد"]',
            '[aria-label^="More options for"]',
            '[aria-label^="خيارات إضافية لـ"]',
        ].join(', ');

        let btns = Array.from(root.querySelectorAll(selectors));
        if (!btns.length) {
            btns = Array.from(root.querySelectorAll('div[role="button"][aria-haspopup="menu"]'))
                        .filter(b => b.querySelector('svg'));
        }
        return btns;
    }

    async function processOne() {
        const limit = getVal('fu-limit', 0);
        if (limit > 0 && count >= limit) {
            running = false;
            setRunning(false);
            updateStatus(`Limit of ${limit} reached ✓`, 'var(--fu-green)');
            return false;
        }

        const buttons = getFriendButtons();

        for (const btn of buttons) {
            if (!running) return false;
            if (btn.dataset.fuDone) continue;
            btn.dataset.fuDone = '1';

            btn.scrollIntoView({ behavior: 'smooth', block: 'center' });
            await sleep(500);

            updateStatus('Opening options…', 'var(--fu-warn)');
            btn.click();
            await sleep(1000);

            const items = Array.from(document.querySelectorAll('[role="menuitem"]'));
            const unfriendOpt = items.find(i =>
                /Unfriend|إلغاء الصداقة|Retirer/i.test(i.innerText || i.textContent)
            );

            if (unfriendOpt) {
                unfriendOpt.click();
                updateStatus('Confirming…', 'var(--fu-warn)');
                await sleep(1500);

                const confirmBtn = Array.from(
                    document.querySelectorAll('div[role="button"], button, [aria-label="Confirm"]')
                ).find(b => {
                    const t = (b.innerText || b.textContent || '').trim().toLowerCase();
                    const l = (b.getAttribute('aria-label') || '').toLowerCase();
                    return ['confirm','تأكيد','confirmer'].includes(t) || ['confirm','تأكيد','confirmer'].includes(l);
                });

                if (confirmBtn) {
                    confirmBtn.click();
                    count++;
                    batchCount++;
                    const countEl = $('fu-count');
                    if (countEl) {
                        countEl.textContent = count;
                        countEl.classList.remove('fu-pop');
                        void countEl.offsetWidth; // reflow
                        countEl.classList.add('fu-pop');
                    }
                    await sleep(1200);
                }

                await batchPauseSleep();
                await antiBanSleep();
                return true;
            } else {
                document.body.click();
                await sleep(400);
            }
        }
        return false;
    }

    async function loop() {
        while (running) {
            const processed = await processOne();
            if (!processed && running) {
                updateStatus('Loading more friends…', 'var(--fu-accent)');
                window.scrollBy(0, 1800);
                await sleep(2500);
            }
        }
    }

    // ─── GUI ──────────────────────────────────────────────────────────────────
    function setRunning(state) {
        running = state;
        const btn = $('fu-btn');
        if (!btn) return;
        if (state) {
            btn.textContent  = '⏸  Pause';
            btn.style.background = 'var(--fu-green)';
            sessionStart = sessionStart || Date.now();
            timerInterval = timerInterval || setInterval(updateTimer, 1000);
            $('fu-min').disabled   = true;
            $('fu-max').disabled   = true;
            $('fu-batch').disabled = true;
            $('fu-bpause').disabled= true;
            $('fu-limit').disabled = true;
        } else {
            btn.textContent  = '▶  Start Unfriending';
            btn.style.background = 'var(--fu-blue)';
            clearInterval(timerInterval);
            timerInterval = null;
            $('fu-min').disabled   = false;
            $('fu-max').disabled   = false;
            $('fu-batch').disabled = false;
            $('fu-bpause').disabled= false;
            $('fu-limit').disabled = false;
        }
    }

    function createGUI() {
        // Inject Google Font
        const fontLink = document.createElement('link');
        fontLink.rel  = 'stylesheet';
        fontLink.href = 'https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Sora:wght@400;600;700&display=swap';
        document.head.appendChild(fontLink);

        const style = document.createElement('style');
        style.textContent = `
            :root {
                --fu-bg:      #0f1117;
                --fu-surface: #1a1d27;
                --fu-border:  #2a2d3a;
                --fu-blue:    #3b82f6;
                --fu-green:   #22c55e;
                --fu-red:     #ef4444;
                --fu-warn:    #f59e0b;
                --fu-accent:  #8b5cf6;
                --fu-muted:   #6b7280;
                --fu-text:    #e2e8f0;
                --fu-sub:     #94a3b8;
                --fu-radius:  14px;
                --fu-font:    'Sora', sans-serif;
                --fu-mono:    'DM Mono', monospace;
            }

            #fu-root * { box-sizing: border-box; margin: 0; padding: 0; }

            #fu-root {
                position: fixed;
                bottom: 20px;
                right: 20px;
                width: clamp(260px, 30vw, 320px);
                font-family: var(--fu-font);
                z-index: 2147483647;
                border-radius: var(--fu-radius);
                box-shadow: 0 20px 60px rgba(0,0,0,0.6), 0 0 0 1px var(--fu-border);
                background: var(--fu-bg);
                color: var(--fu-text);
                transition: all 0.3s cubic-bezier(.4,0,.2,1);
                overflow: hidden;
            }

            /* ── Header ── */
            #fu-header {
                background: linear-gradient(135deg, #1e2235 0%, #161927 100%);
                padding: 14px 16px;
                display: flex;
                align-items: center;
                justify-content: space-between;
                border-bottom: 1px solid var(--fu-border);
                cursor: grab;
                user-select: none;
            }
            #fu-header-left {
                display: flex;
                align-items: center;
                gap: 10px;
            }
            #fu-logo {
                width: 30px; height: 30px;
                background: var(--fu-blue);
                border-radius: 8px;
                display: flex; align-items: center; justify-content: center;
                font-size: 16px;
                flex-shrink: 0;
            }
            #fu-title {
                font-size: 14px;
                font-weight: 700;
                letter-spacing: -0.3px;
                color: var(--fu-text);
                line-height: 1.2;
            }
            #fu-author {
                font-size: 10px;
                color: var(--fu-muted);
                font-family: var(--fu-mono);
            }
            #fu-header-right { display: flex; gap: 6px; }
            .fu-icon-btn {
                width: 26px; height: 26px;
                background: var(--fu-surface);
                border: 1px solid var(--fu-border);
                border-radius: 6px;
                cursor: pointer;
                display: flex; align-items: center; justify-content: center;
                font-size: 12px;
                color: var(--fu-sub);
                transition: background 0.15s, color 0.15s;
            }
            .fu-icon-btn:hover { background: var(--fu-border); color: var(--fu-text); }

            /* ── Body ── */
            #fu-body {
                padding: 14px 16px;
                display: flex;
                flex-direction: column;
                gap: 12px;
            }

            /* ── Stats Row ── */
            #fu-stats {
                display: grid;
                grid-template-columns: 1fr 1fr 1fr;
                gap: 8px;
            }
            .fu-stat {
                background: var(--fu-surface);
                border: 1px solid var(--fu-border);
                border-radius: 10px;
                padding: 8px 10px;
                text-align: center;
            }
            .fu-stat-val {
                font-family: var(--fu-mono);
                font-size: 20px;
                font-weight: 500;
                color: var(--fu-text);
                line-height: 1.1;
                display: block;
                transition: transform 0.15s;
            }
            .fu-stat-val.fu-pop { animation: fuPop 0.25s ease; }
            @keyframes fuPop {
                0%   { transform: scale(1.4); }
                100% { transform: scale(1); }
            }
            .fu-stat-lbl {
                font-size: 9px;
                text-transform: uppercase;
                letter-spacing: 0.8px;
                color: var(--fu-muted);
                margin-top: 3px;
                display: block;
            }

            /* ── Status bar ── */
            #fu-status-wrap {
                background: var(--fu-surface);
                border: 1px solid var(--fu-border);
                border-radius: 8px;
                padding: 8px 12px;
            }
            #fu-status {
                font-size: 12px;
                color: var(--fu-muted);
                font-family: var(--fu-mono);
            }
            #fu-progress-track {
                height: 2px;
                background: var(--fu-border);
                border-radius: 2px;
                margin-top: 6px;
                overflow: hidden;
            }
            #fu-progress-bar {
                height: 100%;
                width: 0;
                border-radius: 2px;
                background: linear-gradient(90deg, var(--fu-blue), var(--fu-accent));
            }

            /* ── Section label ── */
            .fu-section-label {
                font-size: 10px;
                text-transform: uppercase;
                letter-spacing: 1px;
                color: var(--fu-muted);
                margin-bottom: 6px;
                font-weight: 600;
            }

            /* ── Controls Grid ── */
            .fu-grid-2 {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 8px;
            }
            .fu-ctrl {
                background: var(--fu-surface);
                border: 1px solid var(--fu-border);
                border-radius: 8px;
                padding: 8px 10px;
            }
            .fu-ctrl label {
                font-size: 10px;
                color: var(--fu-sub);
                display: block;
                margin-bottom: 4px;
            }
            .fu-ctrl input {
                width: 100%;
                background: transparent;
                border: none;
                outline: none;
                color: var(--fu-text);
                font-family: var(--fu-mono);
                font-size: 15px;
                font-weight: 500;
            }
            .fu-ctrl input:disabled { opacity: 0.4; }
            .fu-ctrl input::-webkit-inner-spin-button { display: none; }

            /* ── Collapsible settings ── */
            #fu-settings-toggle {
                display: flex;
                align-items: center;
                justify-content: space-between;
                cursor: pointer;
                padding: 6px 0;
            }
            #fu-settings-toggle span { font-size: 11px; color: var(--fu-sub); }
            #fu-settings-arrow {
                font-size: 10px;
                color: var(--fu-muted);
                transition: transform 0.2s;
            }
            #fu-settings-panel {
                overflow: hidden;
                max-height: 0;
                transition: max-height 0.3s ease;
            }
            #fu-settings-panel.open { max-height: 300px; }

            /* ── Main button ── */
            #fu-btn {
                width: 100%;
                padding: 13px;
                background: var(--fu-blue);
                color: #fff;
                border: none;
                border-radius: 10px;
                font-family: var(--fu-font);
                font-size: 14px;
                font-weight: 700;
                cursor: pointer;
                letter-spacing: 0.2px;
                transition: background 0.2s, transform 0.1s, opacity 0.2s;
            }
            #fu-btn:hover  { filter: brightness(1.1); }
            #fu-btn:active { transform: scale(0.98); }

            /* ── Reset button ── */
            #fu-reset {
                width: 100%;
                padding: 8px;
                background: transparent;
                color: var(--fu-muted);
                border: 1px solid var(--fu-border);
                border-radius: 8px;
                font-family: var(--fu-font);
                font-size: 12px;
                cursor: pointer;
                transition: color 0.15s, border-color 0.15s;
            }
            #fu-reset:hover { color: var(--fu-red); border-color: var(--fu-red); }

            /* ── Minimized state ── */
            #fu-root.minimized #fu-body { display: none; }
            #fu-root.minimized {
                width: auto;
                border-radius: 40px;
            }
            #fu-root.minimized #fu-header {
                border-bottom: none;
                border-radius: 40px;
                padding: 10px 14px;
            }

            /* ── Dragging ── */
            #fu-root.dragging { opacity: 0.9; cursor: grabbing; }

            /* ── Responsive ── */
            @media (max-width: 480px) {
                #fu-root {
                    bottom: 0; right: 0;
                    width: 100vw;
                    border-bottom-left-radius: 0;
                    border-bottom-right-radius: 0;
                }
            }
        `;
        document.head.appendChild(style);

        const wrap = document.createElement('div');
        wrap.id = 'fu-root';
        wrap.innerHTML = `
          <div id="fu-header">
            <div id="fu-header-left">
              <div id="fu-logo">🗑️</div>
              <div>
                <div id="fu-title">Auto Unfriend</div>
                <div id="fu-author">by Mohamed Gomaa</div>
              </div>
            </div>
            <div id="fu-header-right">
              <div class="fu-icon-btn" id="fu-minimize-btn" title="Minimize">—</div>
            </div>
          </div>

          <div id="fu-body">

            <!-- Stats -->
            <div id="fu-stats">
              <div class="fu-stat">
                <span class="fu-stat-val" id="fu-count">0</span>
                <span class="fu-stat-lbl">Removed</span>
              </div>
              <div class="fu-stat">
                <span class="fu-stat-val" id="fu-timer">00:00</span>
                <span class="fu-stat-lbl">Session</span>
              </div>
              <div class="fu-stat">
                <span class="fu-stat-val" id="fu-rate">0/m</span>
                <span class="fu-stat-lbl">Rate</span>
              </div>
            </div>

            <!-- Status -->
            <div id="fu-status-wrap">
              <div id="fu-status">Ready to start</div>
              <div id="fu-progress-track"><div id="fu-progress-bar"></div></div>
            </div>

            <!-- Anti-Ban: always visible -->
            <div>
              <div class="fu-section-label">⏱ Anti-Ban Delay (seconds)</div>
              <div class="fu-grid-2">
                <div class="fu-ctrl">
                  <label>Min delay</label>
                  <input id="fu-min" type="number" value="3" min="1" max="60">
                </div>
                <div class="fu-ctrl">
                  <label>Max delay</label>
                  <input id="fu-max" type="number" value="8" min="1" max="300">
                </div>
              </div>
            </div>

            <!-- Advanced Settings (collapsible) -->
            <div>
              <div id="fu-settings-toggle">
                <span>⚙️ Advanced settings</span>
                <span id="fu-settings-arrow">▼</span>
              </div>
              <div id="fu-settings-panel">
                <div style="padding-top:8px; display:flex; flex-direction:column; gap:8px;">
                  <div class="fu-section-label">📦 Batch Control</div>
                  <div class="fu-grid-2">
                    <div class="fu-ctrl">
                      <label>Batch size</label>
                      <input id="fu-batch" type="number" value="20" min="0" placeholder="0 = off">
                    </div>
                    <div class="fu-ctrl">
                      <label>Pause (sec)</label>
                      <input id="fu-bpause" type="number" value="60" min="10">
                    </div>
                  </div>
                  <div class="fu-section-label">🎯 Session Limit</div>
                  <div class="fu-ctrl" style="width:100%">
                    <label>Max to remove (0 = unlimited)</label>
                    <input id="fu-limit" type="number" value="0" min="0">
                  </div>
                </div>
              </div>
            </div>

            <!-- Main CTA -->
            <button id="fu-btn">▶  Start Unfriending</button>
            <button id="fu-reset">Reset counter</button>

          </div>
        `;
        document.body.appendChild(wrap);

        // ── Events ──────────────────────────────────────────────────────────

        // Start / Pause
        $('fu-btn').addEventListener('click', () => {
            if (!running) {
                running = true;
                setRunning(true);
                updateStatus('Running…', 'var(--fu-green)');
                loop();
            } else {
                running = false;
                setRunning(false);
                updateStatus('Paused', 'var(--fu-red)');
            }
        });

        // Reset counter
        $('fu-reset').addEventListener('click', () => {
            if (running) return;
            count = 0;
            batchCount = 0;
            sessionStart = null;
            $('fu-count').textContent = '0';
            $('fu-timer').textContent  = '00:00';
            $('fu-rate').textContent   = '0/m';
            updateStatus('Ready to start');
        });

        // Minimize toggle
        $('fu-minimize-btn').addEventListener('click', () => {
            guiMinimized = !guiMinimized;
            wrap.classList.toggle('minimized', guiMinimized);
            $('fu-minimize-btn').textContent = guiMinimized ? '□' : '—';
        });

        // Advanced settings toggle
        $('fu-settings-toggle').addEventListener('click', () => {
            const panel = $('fu-settings-panel');
            const arrow = $('fu-settings-arrow');
            panel.classList.toggle('open');
            arrow.textContent = panel.classList.contains('open') ? '▲' : '▼';
        });

        // Rate calc
        setInterval(() => {
            if (!running || !sessionStart) return;
            const mins = (Date.now() - sessionStart) / 60000;
            const rate = mins > 0 ? (count / mins).toFixed(1) : '0';
            const el = $('fu-rate');
            if (el) el.textContent = `${rate}/m`;
        }, 5000);

        // ── Drag-to-reposition ───────────────────────────────────────────────
        const header = $('fu-header');
        let isDragging = false, ox = 0, oy = 0;

        header.addEventListener('mousedown', e => {
            isDragging = true;
            ox = e.clientX - wrap.getBoundingClientRect().left;
            oy = e.clientY - wrap.getBoundingClientRect().top;
            wrap.classList.add('dragging');
            wrap.style.transition = 'none';
        });
        document.addEventListener('mousemove', e => {
            if (!isDragging) return;
            wrap.style.left   = `${e.clientX - ox}px`;
            wrap.style.top    = `${e.clientY - oy}px`;
            wrap.style.right  = 'auto';
            wrap.style.bottom = 'auto';
        });
        document.addEventListener('mouseup', () => {
            isDragging = false;
            wrap.classList.remove('dragging');
            wrap.style.transition = '';
        });

        // Touch drag support
        header.addEventListener('touchstart', e => {
            const t = e.touches[0];
            isDragging = true;
            ox = t.clientX - wrap.getBoundingClientRect().left;
            oy = t.clientY - wrap.getBoundingClientRect().top;
        }, { passive: true });
        document.addEventListener('touchmove', e => {
            if (!isDragging) return;
            const t = e.touches[0];
            wrap.style.left   = `${t.clientX - ox}px`;
            wrap.style.top    = `${t.clientY - oy}px`;
            wrap.style.right  = 'auto';
            wrap.style.bottom = 'auto';
        }, { passive: true });
        document.addEventListener('touchend', () => { isDragging = false; });
    }

    createGUI();

})();
