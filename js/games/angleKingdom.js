(function (root) {
  const NS = (root.MathIsland = root.MathIsland || {});
  NS.Games = NS.Games || {};

  function classifyAngle(deg) {
    if (deg === 90) return '直角';
    return deg < 90 ? '锐角' : '钝角';
  }

  NS.Games['angle-kingdom'] = {
    classifyAngle,

    generateQuestions(level, count = 5) {
      const list = [];
      if (level === 1) {
        const degs = NS.shuffle([90, 45, 90, 125, 60, 90, 140]).slice(0, count);
        degs.forEach((deg, idx) => {
          const isRight = deg === 90;
          const rot = idx % 2 === 0 ? 0 : NS.pickOne([-25, 20, 35]);
          list.push({
            kind: 'identify',
            deg,
            baseRot: rot,
            answer: classifyAngle(deg),
            onlyRightCheck: idx === 0,
            prompt: '快用“魔法三角尺”贴上去比一比，这是什么角？',
            subhint: '点下面按钮可以把三角尺的直角摆上去对齐哦！',
            answerText: classifyAngle(deg),
            explanation: isRight
              ? '两边和三角尺的直角完全重合，它是标准的直角（90°）！'
              : (deg < 90 ? '它比三角尺的直角更小、更尖，是锐角！' : '它比三角尺的直角张开得更大，是钝角！'),
            hint: '先点“放上魔法三角尺”比一比：比直角小是锐角，一样大是直角，比直角大是钝角！'
          });
        });
      } else if (level === 2) {
        const degs = NS.shuffle([35, 90, 130, 55, 115, 70, 150, 90]).slice(0, count);
        degs.forEach((deg) => {
          const rot = NS.pickOne([-30, -15, 0, 18, 32]);
          const sideLen = NS.pickOne([120, 155, 175]);
          const ans = classifyAngle(deg);
          list.push({
            kind: 'identify',
            deg,
            baseRot: rot,
            sideLen,
            answer: ans,
            prompt: '不管它怎么歪、边有多长，用三角尺比一比它是什么角？',
            subhint: '记住：角的大小只与张口大小有关，与边的长短无关！',
            answerText: ans,
            explanation: `这个角张开了 ${deg}°，${ans === '直角' ? '正好等于直角' : ans === '锐角' ? '比直角小' : '比直角大'}，所以是${ans}！`,
            hint: '点击“放上魔法三角尺”看看两边比直角小还是大！'
          });
        });
      } else {
        // Level 3: Interactive angle builder!
        const targets = NS.shuffle(['锐角', '直角', '钝角', '锐角', '钝角']).slice(0, count);
        targets.forEach((t) => {
          list.push({
            kind: 'build-angle',
            targetType: t,
            answer: t,
            prompt: `动手造角大师：请把橘色魔法射线拉成一个【${t}】！`,
            subhint: t === '直角'
              ? '把开口调到刚好 90°（和虚线直角重合）！'
              : t === '锐角' ? '让开口比直角（90°）小，并且大于 15°！' : '让开口张大，比直角（90°）更大！',
            answerText: t,
            explanation: `你亲手拉出了一个漂亮的${t}！`,
            hint: t === '直角' ? '用按钮或拖动射线，让两条边刚好垂直（90°）！' : `对照虚线直角，${t}要${t === '锐角' ? '比它小' : '比它大'}！`
          });
        });
      }
      return list;
    },

    renderQuestion(container, q, helpers) {
      const cx = 240;
      const cy = 190;
      const len = q.sideLen || 155;

      function polar(angleDeg, radius) {
        const rad = (-angleDeg * Math.PI) / 180;
        return { x: cx + radius * Math.cos(rad), y: cy + radius * Math.sin(rad) };
      }

      if (q.kind === 'identify') {
        let showSetSquare = false;

        function renderAngleSvg() {
          const p1 = polar(q.baseRot, len);
          const p2 = polar(q.baseRot + q.deg, len);
          const sqA = polar(q.baseRot, 115);
          const sqB = polar(q.baseRot + 90, 115);

          // Arc path
          const arcR = 38;
          const a1 = polar(q.baseRot, arcR);
          const a2 = polar(q.baseRot + q.deg, arcR);
          const largeArc = q.deg > 180 ? 1 : 0;

          return `
            <svg viewBox="0 0 480 250" width="100%" style="max-height:245px;">
              <!-- Magic Set Square overlay -->
              ${showSetSquare ? `
                <polygon points="${cx},${cy} ${sqA.x},${sqA.y} ${sqB.x},${sqB.y}"
                  fill="rgba(56, 189, 248, 0.28)" stroke="#0284c7" stroke-width="2.5" stroke-dasharray="6 3"/>
                <text x="${(cx + sqA.x + sqB.x) / 3}" y="${(cy + sqA.y + sqB.y) / 3}" text-anchor="middle"
                  font-size="14" font-weight="900" fill="#0369a1">90°直角尺</text>
              ` : ''}

              <!-- Angle arc -->
              <path d="M ${a1.x} ${a1.y} A ${arcR} ${arcR} 0 ${largeArc} 0 ${a2.x} ${a2.y}"
                fill="none" stroke="#f59e0b" stroke-width="4"/>

              <!-- Rays -->
              <line x1="${cx}" y1="${cy}" x2="${p1.x}" y2="${p1.y}" stroke="#7c3aed" stroke-width="6" stroke-linecap="round"/>
              <line x1="${cx}" y1="${cy}" x2="${p2.x}" y2="${p2.y}" stroke="#ec4899" stroke-width="6" stroke-linecap="round"/>
              <circle cx="${cx}" cy="${cy}" r="8" fill="#1e293b"/>
              <text x="${cx - 12}" y="${cy + 24}" font-size="13" font-weight="800" fill="#475569">顶点</text>
            </svg>
          `;
        }

        container.innerHTML = `
          <div class="angle-canvas-box">
            <div id="angle-svg-slot">${renderAngleSvg()}</div>
            <div style="text-align:center;margin-top:6px;">
              <button id="btn-toggle-sq" class="btn-3d btn-amber btn-sm">📐 放上魔法三角尺比一比</button>
            </div>
          </div>
          <div class="choice-grid" style="max-width:540px;">
            <button class="choice-card" data-val="锐角">
              <span>锐角</span>
              <small style="font-size:13px;color:var(--ink-muted);">比直角小</small>
            </button>
            <button class="choice-card" data-val="直角">
              <span>直角</span>
              <small style="font-size:13px;color:var(--ink-muted);">正好 90°</small>
            </button>
            <button class="choice-card" data-val="钝角">
              <span>钝角</span>
              <small style="font-size:13px;color:var(--ink-muted);">比直角大</small>
            </button>
          </div>
        `;

        container.querySelector('#btn-toggle-sq').addEventListener('click', (e) => {
          NS.Audio.playPop();
          showSetSquare = !showSetSquare;
          container.querySelector('#angle-svg-slot').innerHTML = renderAngleSvg();
          e.currentTarget.textContent = showSetSquare ? '📐 收起魔法三角尺' : '📐 放上魔法三角尺比一比';
        });

        container.querySelectorAll('.choice-card').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (helpers.isLocked()) return;
            if (btn.dataset.val === q.answer) {
              btn.classList.add('correct');
              showSetSquare = true;
              container.querySelector('#angle-svg-slot').innerHTML = renderAngleSvg();
              helpers.onCorrect(q.explanation);
            } else {
              btn.classList.add('wrong');
              helpers.onWrong(q.hint);
            }
          });
        });
      } else {
        // Build-angle interactive lab!
        let curDeg = q.targetType === '锐角' ? 120 : 50;

        function renderBuilder() {
          const pBase = polar(0, 160);
          const pMove = polar(curDeg, 160);
          const p90 = polar(90, 145);
          const a1 = polar(0, 44);
          const a2 = polar(curDeg, 44);

          container.innerHTML = `
            <div class="angle-canvas-box">
              <svg id="builder-svg" viewBox="0 0 480 250" width="100%" style="max-height:245px;">
                <!-- 90 degree guide -->
                <line x1="${cx}" y1="${cy}" x2="${p90.x}" y2="${p90.y}" stroke="#94a3b8" stroke-width="2.5" stroke-dasharray="6 4"/>
                <rect x="${cx}" y="${cy - 18}" width="18" height="18" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="3 2"/>
                <text x="${p90.x + 8}" y="${p90.y + 10}" font-size="13" font-weight="800" fill="#64748b">直角参考线 (90°)</text>

                <!-- Arc -->
                <path d="M ${a1.x} ${a1.y} A 44 44 0 0 0 ${a2.x} ${a2.y}" fill="none" stroke="#f59e0b" stroke-width="4.5"/>
                <!-- Fixed base ray -->
                <line x1="${cx}" y1="${cy}" x2="${pBase.x}" y2="${pBase.y}" stroke="#0ea5e9" stroke-width="7" stroke-linecap="round"/>
                <!-- Movable ray -->
                <line x1="${cx}" y1="${cy}" x2="${pMove.x}" y2="${pMove.y}" stroke="#f97316" stroke-width="7" stroke-linecap="round"/>
                <circle cx="${cx}" cy="${cy}" r="9" fill="#1e293b"/>

                <!-- Draggable handle -->
                <circle id="ray-handle" cx="${pMove.x}" cy="${pMove.y}" r="18" fill="#fb923c" stroke="#ffffff" stroke-width="4" style="cursor:grab;"/>
                <text x="${cx}" y="30" text-anchor="middle" font-size="18" font-weight="900" fill="#0369a1">当前开口：${curDeg}°</text>
              </svg>
            </div>

            <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;">
              <button id="btn-deg-minus" class="btn-3d btn-white btn-sm">◀ 缩小 15°</button>
              <button id="btn-deg-90" class="btn-3d btn-white btn-sm">📐 调到 90°</button>
              <button id="btn-deg-plus" class="btn-3d btn-white btn-sm">张大 15° ▶</button>
              <button id="btn-submit-angle" class="btn-3d btn-green">✅ 就用这个角！</button>
            </div>
          `;

          const svg = container.querySelector('#builder-svg');
          const handle = container.querySelector('#ray-handle');
          let dragging = false;

          handle.addEventListener('pointerdown', (e) => {
            dragging = true;
            handle.setPointerCapture(e.pointerId);
          });
          svg.addEventListener('pointermove', (e) => {
            if (!dragging || helpers.isLocked()) return;
            const rect = svg.getBoundingClientRect();
            const sx = ((e.clientX - rect.left) / rect.width) * 480;
            const sy = ((e.clientY - rect.top) / rect.height) * 250;
            let ang = Math.round((-Math.atan2(sy - cy, sx - cx) * 180) / Math.PI);
            if (ang < 15) ang = 15;
            if (ang > 165) ang = 165;
            if (Math.abs(ang - 90) <= 5) ang = 90; // gentle magnetic snap for 90°
            if (ang !== curDeg) {
              curDeg = ang;
              renderBuilder();
            }
          });
          const stop = () => { dragging = false; };
          svg.addEventListener('pointerup', stop);
          svg.addEventListener('pointercancel', stop);

          container.querySelector('#btn-deg-minus').addEventListener('click', () => {
            NS.Audio.playTick();
            curDeg = Math.max(15, curDeg - 15);
            renderBuilder();
          });
          container.querySelector('#btn-deg-plus').addEventListener('click', () => {
            NS.Audio.playTick();
            curDeg = Math.min(165, curDeg + 15);
            renderBuilder();
          });
          container.querySelector('#btn-deg-90').addEventListener('click', () => {
            NS.Audio.playPop();
            curDeg = 90;
            renderBuilder();
          });
          container.querySelector('#btn-submit-angle').addEventListener('click', () => {
            if (helpers.isLocked()) return;
            const actual = classifyAngle(curDeg);
            if (actual === q.targetType) {
              helpers.onCorrect(`太棒了！${curDeg}° 正是一个漂亮的${actual}！`);
            } else {
              helpers.onWrong(`现在是 ${curDeg}°（${actual}），题目要求造一个【${q.targetType}】哦！`);
            }
          });
        }

        renderBuilder();
      }
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
