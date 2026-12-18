(function (root) {
  const NS = (root.MathIsland = root.MathIsland || {});
  NS.Games = NS.Games || {};

  function formatTime(h, m) {
    return `${h}:${String(m).padStart(2, '0')}`;
  }

  function formatTimeCn(h, m) {
    if (m === 0) return `${h}时整`;
    if (m === 30) return `${h}时30分（${h}时半）`;
    return `${h}时${String(m).padStart(2, '0')}分`;
  }

  function renderClockSvg(h, m, opts = {}) {
    const { showHelper = true, elapsedStart = null, interactive = false } = opts;
    const cx = 140;
    const cy = 140;
    const r = 118;

    const minDeg = m * 6;
    const hourDeg = ((h % 12) + m / 60) * 30;

    function handEnd(deg, length) {
      const rad = ((deg - 90) * Math.PI) / 180;
      return { x: cx + length * Math.cos(rad), y: cy + length * Math.sin(rad) };
    }

    const hEnd = handEnd(hourDeg, 62);
    const mEnd = handEnd(minDeg, 90);

    // Optional shaded sector for elapsed time
    let sectorSvg = '';
    if (elapsedStart !== null) {
      const sDeg = elapsedStart * 6;
      const eDeg = m * 6;
      const diff = (m - elapsedStart + 60) % 60;
      if (diff > 0) {
        const p1 = handEnd(sDeg, 96);
        const p2 = handEnd(eDeg, 96);
        const large = diff > 30 ? 1 : 0;
        sectorSvg = `
          <path d="M ${cx} ${cy} L ${p1.x} ${p1.y} A 96 96 0 ${large} 1 ${p2.x} ${p2.y} Z"
            fill="rgba(251, 191, 36, 0.34)" stroke="#f59e0b" stroke-width="2" stroke-dasharray="4 3"/>
        `;
      }
    }

    const ticks = Array.from({ length: 60 }, (_, i) => {
      const isHour = i % 5 === 0;
      const pOut = handEnd(i * 6, r - 4);
      const pIn = handEnd(i * 6, isHour ? r - 16 : r - 10);
      return `<line x1="${pIn.x}" y1="${pIn.y}" x2="${pOut.x}" y2="${pOut.y}" stroke="${isHour ? '#1e293b' : '#94a3b8'}" stroke-width="${isHour ? 3 : 1.4}" stroke-linecap="round"/>`;
    }).join('');

    const nums = Array.from({ length: 12 }, (_, idx) => {
      const num = idx === 0 ? 12 : idx;
      const p = handEnd(idx * 30, r - 30);
      const pHelp = handEnd(idx * 30, r + 13);
      return `
        <text x="${p.x}" y="${p.y + 6}" text-anchor="middle" font-size="18" font-weight="900" fill="#1e293b">${num}</text>
        ${showHelper ? `<text x="${pHelp.x}" y="${pHelp.y + 4}" text-anchor="middle" font-size="11" font-weight="800" fill="#0284c7">${idx * 5}</text>` : ''}
      `;
    }).join('');

    return `
      <svg id="interactive-clock-svg" class="clock-svg" viewBox="0 0 280 280">
        <circle cx="${cx}" cy="${cy}" r="${r + 20}" fill="#fef3c7" stroke="#f59e0b" stroke-width="4"/>
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="#ffffff" stroke="#cbd5e1" stroke-width="3"/>
        ${sectorSvg}
        ${ticks}
        ${nums}

        <!-- Hour hand (short & chunky) -->
        <line x1="${cx}" y1="${cy}" x2="${hEnd.x}" y2="${hEnd.y}" stroke="#ef4444" stroke-width="8" stroke-linecap="round"/>
        <!-- Minute hand (long & blue) -->
        <line x1="${cx}" y1="${cy}" x2="${mEnd.x}" y2="${mEnd.y}" stroke="#0ea5e9" stroke-width="5.5" stroke-linecap="round"/>
        ${interactive ? `<circle id="clock-min-handle" cx="${mEnd.x}" cy="${mEnd.y}" r="12" fill="#38bdf8" stroke="#ffffff" stroke-width="3" style="cursor:grab;"/>` : ''}
        <circle cx="${cx}" cy="${cy}" r="8" fill="#1e293b"/>
        <circle cx="${cx}" cy="${cy}" r="3" fill="#fbbf24"/>
      </svg>
    `;
  }

  function makeTimeChoices(h, m) {
    const correct = formatTime(h, m);
    const set = new Set([correct]);
    const candidates = [
      formatTime(h, (m + 5) % 60),
      formatTime(h, (m + 55) % 60),
      formatTime((h % 12) + 1, m),
      formatTime(h === 1 ? 12 : h - 1, m),
      formatTime(h, (m + 30) % 60)
    ];
    for (const c of NS.shuffle(candidates)) {
      if (set.size >= 4) break;
      set.add(c);
    }
    return NS.shuffle(Array.from(set));
  }

  NS.Games['time-castle'] = {
    formatTime,

    generateQuestions(level, count = 5) {
      const list = [];
      if (level === 1) {
        const minsPool = [0, 30, 15, 45, 20, 10, 40, 25];
        for (let i = 0; i < count; i++) {
          const h = NS.randInt(1, 12);
          const m = minsPool[i % minsPool.length];
          const ans = formatTime(h, m);
          list.push({
            kind: 'read-clock',
            h,
            m,
            answer: ans,
            choices: makeTimeChoices(h, m),
            prompt: '看一看魔法大钟表，现在是几时几分？',
            subhint: '红色短针是时针，蓝色长针是分针（每走 1 大格 = 5 分钟）！',
            answerText: `${ans}（${formatTimeCn(h, m)}）`,
            explanation: `时针刚走过 ${h}，分针指着 ${m / 5 === 0 ? 12 : m / 5}（${m} 分），所以是 ${ans}！`,
            hint: `先看红色短针刚走过几，再看蓝色长针对应的蓝色小数字（共 ${m} 分）！`
          });
        }
      } else if (level === 2) {
        // Hands-on Set the Clock!
        const minsPool = NS.shuffle([15, 25, 30, 40, 45, 50, 10, 20]);
        for (let i = 0; i < count; i++) {
          const h = NS.randInt(2, 11);
          const m = minsPool[i % minsPool.length];
          const ans = formatTime(h, m);
          list.push({
            kind: 'set-clock',
            targetH: h,
            targetM: m,
            startH: ((h + 2) % 12) || 12,
            startM: 0,
            answer: ans,
            prompt: `动手拨钟表：请把指针拨到【${formatTimeCn(h, m)}（${ans}）】！`,
            subhint: '拖动蓝色分针圆点，或用下方按钮调好时针和分针！',
            answerText: ans,
            explanation: `拨得超精准！时针刚过 ${h}，分针指向 ${m} 分，正好是 ${ans}！`,
            hint: `先用“+1时”调到 ${h} 时，再把分针调到 ${m} 分！`
          });
        }
      } else {
        // Level 3: Elapsed time with visual sector
        for (let i = 0; i < count; i++) {
          const h = NS.randInt(7, 11);
          const startM = NS.pickOne([5, 10, 15, 20]);
          const dur = NS.pickOne([15, 20, 25, 30, 35]);
          const endM = startM + dur; // always <= 55, within same hour for clean G2 scope
          const choices = NS.shuffle(Array.from(new Set([dur, dur + 5, Math.max(5, dur - 5), dur + 10]))).slice(0, 4);
          list.push({
            kind: 'elapsed',
            h,
            startM,
            endM,
            answer: dur,
            choices,
            prompt: `小栗子从 ${formatTime(h, startM)} 开始画画，到 ${formatTime(h, endM)} 画完，一共画了多少分钟？`,
            subhint: '数一数钟面上黄色扇形跨过了几大格（每大格 5 分钟）！',
            answerText: `${dur} 分钟`,
            explanation: `${endM} − ${startM} = ${dur} 分钟（共 ${dur / 5} 个大格）！`,
            hint: `用结束的分钟数减去开始的分钟数：${endM} − ${startM} = ?`
          });
        }
      }
      return list;
    },

    renderQuestion(container, q, helpers) {
      if (q.kind === 'read-clock') {
        container.innerHTML = `
          <div class="clock-stage">
            ${renderClockSvg(q.h, q.m, { showHelper: true })}
          </div>
          <div class="choice-grid">
            ${q.choices.map((c) => `
              <button class="choice-card" data-val="${c}">${c}</button>
            `).join('')}
          </div>
        `;
        container.querySelectorAll('.choice-card').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (helpers.isLocked()) return;
            if (btn.dataset.val === q.answer) {
              btn.classList.add('correct');
              helpers.onCorrect(q.explanation);
            } else {
              btn.classList.add('wrong');
              helpers.onWrong(q.hint);
            }
          });
        });
      } else if (q.kind === 'set-clock') {
        let curH = q.startH;
        let curM = q.startM;

        function renderInteractiveClock() {
          container.innerHTML = `
            <div class="clock-stage">
              <div style="font-size:20px;font-weight:900;color:var(--amber-dark);background:#fef3c7;padding:6px 18px;border-radius:999px;">
                目标时间：${formatTime(q.targetH, q.targetM)}（当前已拨：${formatTime(curH, curM)}）
              </div>
              ${renderClockSvg(curH, curM, { showHelper: true, interactive: true })}
              <div class="clock-controls">
                <button id="btn-h-minus" class="btn-3d btn-white btn-sm">−1 时</button>
                <button id="btn-h-plus" class="btn-3d btn-coral btn-sm">+1 时</button>
                <button id="btn-m-minus" class="btn-3d btn-white btn-sm">−5 分</button>
                <button id="btn-m-plus" class="btn-3d btn-sm">+5 分</button>
                <button id="btn-clock-ok" class="btn-3d btn-green">✅ 拨好啦！</button>
              </div>
            </div>
          `;

          const svg = container.querySelector('#interactive-clock-svg');
          const handle = container.querySelector('#clock-min-handle');
          let dragging = false;

          handle.addEventListener('pointerdown', (e) => {
            dragging = true;
            handle.setPointerCapture(e.pointerId);
          });
          svg.addEventListener('pointermove', (e) => {
            if (!dragging || helpers.isLocked()) return;
            const rect = svg.getBoundingClientRect();
            const sx = ((e.clientX - rect.left) / rect.width) * 280;
            const sy = ((e.clientY - rect.top) / rect.height) * 280;
            let deg = (Math.atan2(sy - 140, sx - 140) * 180) / Math.PI + 90;
            if (deg < 0) deg += 360;
            const snappedMin = (Math.round(deg / 30) * 5) % 60;
            if (snappedMin !== curM) {
              curM = snappedMin;
              NS.Audio.playTick();
              renderInteractiveClock();
            }
          });
          const stop = () => { dragging = false; };
          svg.addEventListener('pointerup', stop);
          svg.addEventListener('pointercancel', stop);

          container.querySelector('#btn-h-plus').addEventListener('click', () => {
            NS.Audio.playTick();
            curH = curH === 12 ? 1 : curH + 1;
            renderInteractiveClock();
          });
          container.querySelector('#btn-h-minus').addEventListener('click', () => {
            NS.Audio.playTick();
            curH = curH === 1 ? 12 : curH - 1;
            renderInteractiveClock();
          });
          container.querySelector('#btn-m-plus').addEventListener('click', () => {
            NS.Audio.playTick();
            curM += 5;
            if (curM >= 60) {
              curM = 0;
              curH = curH === 12 ? 1 : curH + 1;
            }
            renderInteractiveClock();
          });
          container.querySelector('#btn-m-minus').addEventListener('click', () => {
            NS.Audio.playTick();
            curM -= 5;
            if (curM < 0) {
              curM = 55;
              curH = curH === 1 ? 12 : curH - 1;
            }
            renderInteractiveClock();
          });
          container.querySelector('#btn-clock-ok').addEventListener('click', () => {
            if (helpers.isLocked()) return;
            if (curH === q.targetH && curM === q.targetM) {
              helpers.onCorrect(q.explanation);
            } else {
              helpers.onWrong(`现在钟表是 ${formatTime(curH, curM)}，我们要拨到 ${formatTime(q.targetH, q.targetM)} 哦！`);
            }
          });
        }

        renderInteractiveClock();
      } else {
        container.innerHTML = `
          <div class="clock-stage">
            ${renderClockSvg(q.h, q.endM, { showHelper: true, elapsedStart: q.startM })}
            <div style="font-size:15px;font-weight:800;color:var(--amber-dark);">
              黄色扇形就是经过的时间：${formatTime(q.h, q.startM)} → ${formatTime(q.h, q.endM)}
            </div>
          </div>
          <div class="choice-grid">
            ${q.choices.map((c) => `
              <button class="choice-card" data-val="${c}">${c} 分钟</button>
            `).join('')}
          </div>
        `;
        container.querySelectorAll('.choice-card').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (helpers.isLocked()) return;
            if (Number(btn.dataset.val) === q.answer) {
              btn.classList.add('correct');
              helpers.onCorrect(q.explanation);
            } else {
              btn.classList.add('wrong');
              helpers.onWrong(q.hint);
            }
          });
        });
      }
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
