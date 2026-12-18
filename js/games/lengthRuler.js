(function (root) {
  const NS = (root.MathIsland = root.MathIsland || {});
  NS.Games = NS.Games || {};

  const MEASURABLE_ITEMS = [
    { name: '彩色铅笔', color: '#f59e0b', tip: '#fb7185', kind: 'pencil' },
    { name: '魔法蜡笔', color: '#38bdf8', tip: '#0284c7', kind: 'crayon' },
    { name: '绿色树叶', color: '#22c55e', tip: '#15803d', kind: 'leaf' },
    { name: '玩具钥匙', color: '#a78bfa', tip: '#7c3aed', kind: 'key' },
    { name: '小毛毛虫', color: '#84cc16', tip: '#4d7c0f', kind: 'bug' }
  ];

  const UNIT_FACTS = [
    { item: '一棵大树高约 8 (  )', emoji: '🌳', answer: '米', explain: '大树很高，用“米”做单位！' },
    { item: '一支铅笔长约 18 (  )', emoji: '✏️', answer: '厘米', explain: '铅笔比较短，用“厘米”做单位！' },
    { item: '教室长约 9 (  )', emoji: '🏫', answer: '米', explain: '教室很长，用“米”做单位！' },
    { item: '一块橡皮长约 4 (  )', emoji: '🧽', answer: '厘米', explain: '橡皮小小一块，用“厘米”！' },
    { item: '数学课本宽约 18 (  )', emoji: '📘', answer: '厘米', explain: '课本宽度用“厘米”！' },
    { item: '学校旗杆高约 12 (  )', emoji: '🚩', answer: '米', explain: '旗杆非常高，用“米”！' },
    { item: '小床长约 2 (  )', emoji: '🛏️', answer: '米', explain: '床大约 2 米长！' },
    { item: '一根牙刷长约 16 (  )', emoji: '🪥', answer: '厘米', explain: '牙刷短小，用“厘米”！' },
    { item: '二年级小朋友身高约 130 (  )', emoji: '🧒', answer: '厘米', explain: '130 厘米就是 1 米 30 厘米，注意数字是 130 哦！' },
    { item: '一层楼高约 3 (  )', emoji: '🏢', answer: '米', explain: '一层楼大约 3 米高！' }
  ];

  const CONVERSION_QS = [
    { prompt: '单位魔法换算：1 米 = ( ? ) 厘米', answer: 100, unit: '厘米', choices: [10, 50, 100, 1000], explain: '记住进率：1 米 = 100 厘米！' },
    { prompt: '单位魔法换算：2 米 = ( ? ) 厘米', answer: 200, unit: '厘米', choices: [20, 120, 200, 2000], explain: '1 米 = 100 厘米，2 米就是 200 厘米！' },
    { prompt: '单位魔法换算：300 厘米 = ( ? ) 米', answer: 3, unit: '米', choices: [3, 30, 300, 13], explain: '100 厘米 = 1 米，300 厘米 = 3 米！' },
    { prompt: '单位魔法换算：1 米 25 厘米 = ( ? ) 厘米', answer: 125, unit: '厘米', choices: [35, 125, 150, 250], explain: '1 米 = 100 厘米，100 + 25 = 125 厘米！' },
    { prompt: '单位魔法换算：1 米 − 40 厘米 = ( ? ) 厘米', answer: 60, unit: '厘米', choices: [40, 50, 60, 140], explain: '先把 1 米变成 100 厘米，100 − 40 = 60 厘米！' }
  ];

  function drawItemSvg(item, x, y, widthPx) {
    if (item.kind === 'pencil') {
      const bodyW = Math.max(24, widthPx - 26);
      return `
        <g transform="translate(${x}, ${y})">
          <rect x="0" y="6" width="14" height="26" rx="4" fill="#fda4af" stroke="#be123c" stroke-width="2"/>
          <rect x="12" y="6" width="8" height="26" fill="#cbd5e1" stroke="#64748b" stroke-width="1.5"/>
          <rect x="20" y="6" width="${bodyW - 14}" height="26" fill="${item.color}" stroke="#b45309" stroke-width="2"/>
          <polygon points="${bodyW + 6},6 ${widthPx},19 ${bodyW + 6},32" fill="#fde68a" stroke="#b45309" stroke-width="2"/>
          <polygon points="${widthPx - 9},15 ${widthPx},19 ${widthPx - 9},23" fill="#1e293b"/>
        </g>`;
    }
    if (item.kind === 'bug') {
      const segs = Math.max(3, Math.round(widthPx / 32));
      const r = 15;
      const step = (widthPx - r * 2) / Math.max(1, segs - 1);
      let circles = '';
      for (let i = 0; i < segs; i++) {
        const cx = r + i * step;
        const cy = 20 + (i % 2 === 0 ? -2 : 2);
        circles += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${i === segs - 1 ? '#65a30d' : item.color}" stroke="#365314" stroke-width="2"/>`;
      }
      const headX = widthPx - r;
      return `
        <g transform="translate(${x}, ${y})">
          ${circles}
          <circle cx="${headX + 5}" cy="15" r="3" fill="#1e293b"/>
          <path d="M${headX + 3},24 Q${headX + 7},28 ${headX + 11},24" fill="none" stroke="#1e293b" stroke-width="2" stroke-linecap="round"/>
        </g>`;
    }
    return `
      <g transform="translate(${x}, ${y})">
        <rect x="0" y="5" width="${widthPx}" height="28" rx="14" fill="${item.color}" stroke="${item.tip}" stroke-width="2.5"/>
        <rect x="14" y="10" width="${Math.max(10, widthPx - 28)}" height="7" rx="4" fill="rgba(255,255,255,0.4)"/>
        <circle cx="${widthPx - 14}" cy="19" r="5" fill="${item.tip}"/>
      </g>`;
  }

  function makeChoices(correct, minVal, maxVal) {
    const set = new Set([correct]);
    const offsets = [-3, -2, -1, 1, 2, 3];
    for (const off of NS.shuffle(offsets)) {
      if (set.size >= 4) break;
      const cand = correct + off;
      if (cand >= minVal && cand <= maxVal) set.add(cand);
    }
    while (set.size < 4) set.add(NS.randInt(minVal, maxVal));
    return NS.shuffle(Array.from(set));
  }

  NS.Games['length-ruler'] = {
    generateQuestions(level, count = 5) {
      const list = [];
      if (level === 1) {
        const usedLengths = NS.shuffle([3, 4, 5, 6, 7, 8, 9, 10]);
        for (let i = 0; i < count; i++) {
          const item = MEASURABLE_ITEMS[i % MEASURABLE_ITEMS.length];
          const len = usedLengths[i];
          const startOffset = NS.randInt(1, 3); // Ruler initially offset so child drags to align 0!
          list.push({
            kind: 'measure-drag',
            item,
            lengthCm: len,
            initialOffsetCm: startOffset,
            choices: makeChoices(len, 1, 12),
            prompt: `拖一拖下面的木尺，把“0”刻度对准${item.name}的左端，量出它长几厘米！`,
            subhint: '提示：也可以点“自动对齐 0 刻度”帮忙对齐哦~',
            answerText: `${len} 厘米`,
            explanation: `把左端对准 0 刻度，右端正好指在 ${len}，所以长 ${len} 厘米！`,
            hint: '先左右拖动尺子，让 0 刻度线对齐物体的最左边，再看最右边指着几！'
          });
        }
      } else if (level === 2) {
        const picked = NS.shuffle(UNIT_FACTS).slice(0, count);
        picked.forEach((f) => {
          list.push({
            kind: 'unit-pick',
            emoji: f.emoji,
            text: f.item,
            answer: f.answer,
            prompt: `选一选合适单位：${f.item}`,
            subhint: '想想它和我们的手臂（约 1 米）或手指（约 1 厘米）谁更接近？',
            answerText: f.answer,
            explanation: f.explain,
            hint: '量短小的物体用“厘米”，量高大长远的物体用“米”哦！',
            mistakeOptions: ['厘米', '米']
          });
        });
      } else {
        // Level 3: mix of broken ruler & conversions
        const convPool = NS.shuffle(CONVERSION_QS);
        let convIdx = 0;
        for (let i = 0; i < count; i++) {
          if (i % 2 === 0) {
            const item = MEASURABLE_ITEMS[i % MEASURABLE_ITEMS.length];
            const startCm = NS.randInt(2, 5);
            const len = NS.randInt(3, 11 - startCm);
            const endCm = startCm + len;
            list.push({
              kind: 'broken-ruler',
              item,
              startCm,
              endCm,
              lengthCm: len,
              choices: makeChoices(len, 1, 11),
              prompt: `断尺大挑战！${item.name}从 ${startCm} 厘米量到 ${endCm} 厘米，它实际长多少厘米？`,
              subhint: '不是从 0 开始量的时候，用“终点刻度 − 起点刻度”！',
              answerText: `${len} 厘米`,
              explanation: `终点 ${endCm} − 起点 ${startCm} = ${len} 厘米！`,
              hint: `别直接看右边的 ${endCm} 哦！要算 ${endCm} − ${startCm} = ?`
            });
          } else {
            const cq = convPool[convIdx++ % convPool.length];
            list.push({
              kind: 'conversion',
              prompt: cq.prompt,
              choices: cq.choices,
              answer: cq.answer,
              unit: cq.unit,
              answerText: `${cq.answer} ${cq.unit}`,
              explanation: cq.explain,
              hint: '记住：1 米 = 100 厘米，把单位变一致再算！',
              mistakeOptions: cq.choices.map((c) => `${c} ${cq.unit}`)
            });
          }
        }
      }
      return list;
    },

    renderQuestion(container, q, helpers) {
      if (q.kind === 'measure-drag') {
        const pxPerCm = 46;
        const leftPad = 56;
        const itemX = leftPad + 1 * pxPerCm;
        let rulerOffsetPx = q.initialOffsetCm * pxPerCm; // ruler starts shifted right

        container.innerHTML = `
          <div class="ruler-stage">
            <svg id="ruler-svg" class="ruler-svg-wrap" viewBox="0 0 680 170">
              <!-- Dashed alignment guide at object left and right -->
              <line x1="${itemX}" y1="12" x2="${itemX}" y2="155" stroke="#0ea5e9" stroke-width="2" stroke-dasharray="5 4" opacity="0.7"/>
              <line x1="${itemX + q.lengthCm * pxPerCm}" y1="12" x2="${itemX + q.lengthCm * pxPerCm}" y2="155" stroke="#f59e0b" stroke-width="2" stroke-dasharray="5 4" opacity="0.7"/>

              <!-- Object to measure -->
              ${drawItemSvg(q.item, itemX, 24, q.lengthCm * pxPerCm)}

              <!-- Draggable wooden ruler group -->
              <g id="draggable-ruler" style="cursor:grab;">
                <rect x="0" y="84" width="${12 * pxPerCm + 40}" height="64" rx="8" fill="#fde68a" stroke="#d97706" stroke-width="3"/>
                <rect x="4" y="88" width="${12 * pxPerCm + 32}" height="10" rx="4" fill="#fef3c7" opacity="0.8"/>
                ${Array.from({ length: 121 }, (_, mm) => {
                  const tx = 20 + (mm / 10) * pxPerCm;
                  const isCm = mm % 10 === 0;
                  const isHalf = mm % 5 === 0 && !isCm;
                  const h = isCm ? 24 : isHalf ? 15 : 9;
                  return `
                    <line x1="${tx}" y1="84" x2="${tx}" y2="${84 + h}" stroke="#78350f" stroke-width="${isCm ? 2.2 : 1.1}"/>
                    ${isCm ? `<text x="${tx}" y="132" text-anchor="middle" font-size="16" font-weight="900" fill="${mm === 0 ? '#e11d48' : '#78350f'}">${mm / 10}</text>` : ''}
                  `;
                }).join('')}
                <text x="${12 * pxPerCm + 18}" y="142" font-size="12" font-weight="800" fill="#92400e">cm</text>
              </g>
            </svg>
            <div class="ruler-controls-tip">
              <span id="ruler-align-status">👆 左右拖动木尺，让红色 0 刻度线对齐蓝色虚线！</span>
              <button id="btn-snap-zero" class="btn-lesson-mini">✨ 自动对齐 0 刻度</button>
            </div>
          </div>

          <div class="choice-grid">
            ${q.choices.map((c) => `
              <button class="choice-card" data-val="${c}">
                <span>${c} <small style="font-size:15px;">厘米</small></span>
              </button>
            `).join('')}
          </div>
        `;

        const svg = container.querySelector('#ruler-svg');
        const rulerG = container.querySelector('#draggable-ruler');
        const statusEl = container.querySelector('#ruler-align-status');
        const alignedX = itemX - 20; // ruler's 0 tick is at local x=20

        function updateRulerPos(x) {
          rulerOffsetPx = Math.max(-20, Math.min(220, x));
          rulerG.setAttribute('transform', `translate(${rulerOffsetPx}, 0)`);
          if (Math.abs(rulerOffsetPx - alignedX) < 10) {
            rulerOffsetPx = alignedX;
            rulerG.setAttribute('transform', `translate(${alignedX}, 0)`);
            statusEl.textContent = '✅ 0 刻度已经对齐啦！快看橙色虚线指着数字几？';
            statusEl.style.color = '#15803d';
          } else {
            statusEl.textContent = '👆 左右拖动木尺，让红色 0 刻度线对齐蓝色虚线！';
            statusEl.style.color = '#0369a1';
          }
        }
        updateRulerPos(alignedX + q.initialOffsetCm * pxPerCm);

        let dragging = false;
        let dragStartClientX = 0;
        let dragStartOffset = 0;

        rulerG.addEventListener('pointerdown', (e) => {
          dragging = true;
          dragStartClientX = e.clientX;
          dragStartOffset = rulerOffsetPx;
          rulerG.style.cursor = 'grabbing';
          rulerG.setPointerCapture(e.pointerId);
        });
        rulerG.addEventListener('pointermove', (e) => {
          if (!dragging) return;
          const rect = svg.getBoundingClientRect();
          const scale = 680 / Math.max(1, rect.width);
          const dx = (e.clientX - dragStartClientX) * scale;
          updateRulerPos(dragStartOffset + dx);
        });
        const stopDrag = () => {
          dragging = false;
          rulerG.style.cursor = 'grab';
        };
        rulerG.addEventListener('pointerup', stopDrag);
        rulerG.addEventListener('pointercancel', stopDrag);

        container.querySelector('#btn-snap-zero').addEventListener('click', () => {
          NS.Audio.playPop();
          updateRulerPos(alignedX);
        });

        container.querySelectorAll('.choice-card').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (helpers.isLocked()) return;
            const val = Number(btn.dataset.val);
            if (val === q.lengthCm) {
              btn.classList.add('correct');
              updateRulerPos(alignedX);
              helpers.onCorrect(`量得真准！${q.item.name}正好长 ${q.lengthCm} 厘米！`);
            } else {
              btn.classList.add('wrong');
              helpers.onWrong(q.hint);
            }
          });
        });
      } else if (q.kind === 'broken-ruler') {
        const pxPerCm = 46;
        const tickX = (cm) => 36 + cm * pxPerCm;
        const startX = tickX(q.startCm);
        const endX = tickX(q.endCm);

        container.innerHTML = `
          <div class="ruler-stage">
            <svg class="ruler-svg-wrap" viewBox="0 0 680 175">
              <line x1="${startX}" y1="12" x2="${startX}" y2="155" stroke="#0ea5e9" stroke-width="2.5" stroke-dasharray="5 4"/>
              <line x1="${endX}" y1="12" x2="${endX}" y2="155" stroke="#f59e0b" stroke-width="2.5" stroke-dasharray="5 4"/>
              ${drawItemSvg(q.item, startX, 24, endX - startX)}

              <!-- Broken ruler starting at 1 -->
              <g>
                <path d="M58,84 L640,84 L640,148 L58,148 L66,132 L54,116 L66,100 Z" fill="#fde68a" stroke="#d97706" stroke-width="3"/>
                ${Array.from({ length: 12 }, (_, i) => {
                  const cm = i + 1;
                  const x = tickX(cm);
                  const isEdge = cm === q.startCm || cm === q.endCm;
                  return `
                    <line x1="${x}" y1="84" x2="${x}" y2="108" stroke="${isEdge ? '#e11d48' : '#78350f'}" stroke-width="${isEdge ? 3 : 2}"/>
                    <text x="${x}" y="132" text-anchor="middle" font-size="16" font-weight="900" fill="${isEdge ? '#e11d48' : '#78350f'}">${cm}</text>
                  `;
                }).join('')}
              </g>
            </svg>
            <div class="ruler-controls-tip">
              <span>🔍 起点在 <strong>${q.startCm} cm</strong>，终点在 <strong>${q.endCm} cm</strong>，数一数中间有几大格！</span>
            </div>
          </div>
          <div class="choice-grid">
            ${q.choices.map((c) => `
              <button class="choice-card" data-val="${c}">
                <span>${c} <small style="font-size:15px;">厘米</small></span>
              </button>
            `).join('')}
          </div>
        `;

        container.querySelectorAll('.choice-card').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (helpers.isLocked()) return;
            const val = Number(btn.dataset.val);
            if (val === q.lengthCm) {
              btn.classList.add('correct');
              helpers.onCorrect(`太聪明啦！${q.endCm} − ${q.startCm} = ${q.lengthCm} 厘米！`);
            } else {
              btn.classList.add('wrong');
              helpers.onWrong(q.hint);
            }
          });
        });
      } else if (q.kind === 'unit-pick') {
        container.innerHTML = `
          <div style="text-align:center;padding:18px 26px;background:#f0f9ff;border:3px solid #bae6fd;border-radius:24px;">
            <div style="font-size:66px;line-height:1.1;margin-bottom:8px;">${q.emoji}</div>
            <div style="font-size:28px;font-weight:900;color:var(--ink-dark);">${q.text}</div>
          </div>
          <div class="choice-grid" style="max-width:460px;">
            <button class="choice-card" data-val="厘米">
              <span>厘米 (cm)</span>
              <small style="font-size:13px;color:var(--ink-muted);">约手指宽度</small>
            </button>
            <button class="choice-card" data-val="米">
              <span>米 (m)</span>
              <small style="font-size:13px;color:var(--ink-muted);">约双臂展开</small>
            </button>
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
      } else {
        // Conversion
        container.innerHTML = `
          <div class="equation-banner">${q.prompt.replace('单位魔法换算：', '')}</div>
          <div class="choice-grid">
            ${q.choices.map((c) => `
              <button class="choice-card" data-val="${c}">
                <span>${c} <small style="font-size:15px;">${q.unit}</small></span>
              </button>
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
