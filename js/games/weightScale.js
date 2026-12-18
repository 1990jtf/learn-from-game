(function (root) {
  const NS = (root.MathIsland = root.MathIsland || {});
  NS.Games = NS.Games || {};

  const SCALE_ITEMS = [
    { name: '大苹果', icon: '🍎', grams: 250 },
    { name: '一袋食盐', icon: '🧂', grams: 500 },
    { name: '草莓蛋糕', icon: '🍰', grams: 350 },
    { name: '大菠萝', icon: '🍍', grams: 1200 },
    { name: '小西瓜', icon: '🍉', grams: 1500 },
    { name: '面包篮', icon: '🥖', grams: 700 }
  ];

  const ESTIMATE_ITEMS = [
    { text: '1 个鸡蛋大约重 50 (  )', icon: '🥚', answer: '克', explain: '鸡蛋比较轻，大约重 50 克！' },
    { text: '1 个大西瓜大约重 4 (  )', icon: '🍉', answer: '千克', explain: '西瓜沉甸甸的，大约重 4 千克！' },
    { text: '1 枚 2 分硬币大约重 1 (  )', icon: '🪙', answer: '克', explain: '硬币非常轻，约重 1 克！' },
    { text: '二年级小朋友体重大约 25 (  )', icon: '🧒', answer: '千克', explain: '小朋友的体重大约是 25 千克（50 斤）！' },
    { text: '1 袋食盐正好重 500 (  )', icon: '🧂', answer: '克', explain: '1 袋食盐重 500 克，2 袋食盐正好 1 千克！' },
    { text: '1 个装满书的书包大约重 3 (  )', icon: '🎒', answer: '千克', explain: '装满书的书包大约重 3 千克！' },
    { text: '1 支牙膏大约重 120 (  )', icon: '🪥', answer: '克', explain: '牙膏比较轻，大约重 120 克！' }
  ];

  const CONV_BANK = [
    { prompt: '质量换算：1 千克 = ( ? ) 克', choices: [10, 100, 500, 1000], answer: 1000, unit: '克', explain: '牢记进率：1 千克 = 1000 克！' },
    { prompt: '质量换算：3 千克 = ( ? ) 克', choices: [30, 300, 3000, 1300], answer: 3000, unit: '克', explain: '1 千克 = 1000 克，3 千克 = 3000 克！' },
    { prompt: '质量换算：2000 克 = ( ? ) 千克', choices: [2, 20, 200, 2000], answer: 2, unit: '千克', explain: '1000 克 = 1 千克，2000 克 = 2 千克！' },
    { prompt: '质量换算：500 克 + 500 克 = ( ? ) 千克', choices: [1, 10, 100, 1000], answer: 1, unit: '千克', explain: '500 + 500 = 1000 克，正好等于 1 千克！' },
    { prompt: '质量换算：1 千克 − 400 克 = ( ? ) 克', choices: [400, 500, 600, 1400], answer: 600, unit: '克', explain: '把 1 千克变成 1000 克，1000 − 400 = 600 克！' }
  ];

  function formatWeight(g) {
    if (g >= 1000 && g % 1000 === 0) return `${g / 1000} 千克`;
    if (g > 1000) return `${Math.floor(g / 1000)} 千克 ${g % 1000} 克`;
    return `${g} 克`;
  }

  NS.Games['weight-scale'] = {
    generateQuestions(level, count = 5) {
      const list = [];
      if (level === 1) {
        NS.shuffle(SCALE_ITEMS).slice(0, count).forEach((item) => {
          list.push({
            kind: 'balance',
            item,
            targetGrams: item.grams,
            prompt: `森林天平称重：左盘的${item.name}重【${formatWeight(item.grams)}】，快往右盘放砝码让天平平衡！`,
            subhint: '点击下方砝码放到右盘，点右盘里的砝码可以拿下来哦！记住 1千克 = 1000克！',
            answerText: formatWeight(item.grams),
            explanation: `天平完美平衡！右盘砝码总重正好等于 ${formatWeight(item.grams)}！`,
            hint: `左盘是 ${item.grams} 克，继续加减右盘的砝码，直到两边一样重！`
          });
        });
      } else if (level === 2) {
        NS.shuffle(ESTIMATE_ITEMS).slice(0, count).forEach((e) => {
          list.push({
            kind: 'estimate',
            ...e,
            prompt: `生活小估重：${e.text}`,
            subhint: '轻的小东西用“克(g)”，重的物体用“千克(kg)”！',
            answerText: e.answer,
            explanation: e.explain,
            hint: '想一想它拿在手里轻飘飘还是沉甸甸？'
          });
        });
      } else {
        NS.shuffle(CONV_BANK).slice(0, count).forEach((c) => {
          list.push({
            kind: 'conv',
            ...c,
            subhint: '记住：1 千克 = 1000 克！',
            answerText: `${c.answer} ${c.unit}`,
            explanation: c.explain,
            hint: '1 千克 = 1000 克，先统一单位再计算！'
          });
        });
      }
      return list;
    },

    renderQuestion(container, q, helpers) {
      if (q.kind === 'balance') {
        const placed = [];
        const WEIGHTS = [
          { label: '1千克', g: 1000 },
          { label: '500克', g: 500 },
          { label: '200克', g: 200 },
          { label: '100克', g: 100 },
          { label: '50克', g: 50 }
        ];

        function renderScale() {
          const rightG = placed.reduce((s, w) => s + w.g, 0);
          const diff = rightG - q.targetGrams;
          // Positive diff => right pan is heavier => tilt clockwise (+)
          const tiltDeg = Math.max(-16, Math.min(16, (diff / Math.max(400, q.targetGrams)) * 18));
          const isBalanced = rightG === q.targetGrams;

          container.innerHTML = `
            <div class="scale-stage">
              <svg viewBox="0 0 440 200" width="100%" style="max-width:440px;">
                <!-- Base & Pillar -->
                <rect x="155" y="176" width="130" height="16" rx="8" fill="#64748b"/>
                <rect x="212" y="68" width="16" height="110" rx="6" fill="#94a3b8"/>
                <polygon points="220,46 212,68 228,68" fill="${isBalanced ? '#22c55e' : '#f59e0b'}"/>

                <!-- Tilting Beam -->
                <g transform="rotate(${tiltDeg}, 220, 72)" style="transition: transform 0.35s cubic-bezier(0.34,1.56,0.64,1);">
                  <rect x="64" y="66" width="312" height="12" rx="6" fill="${isBalanced ? '#22c55e' : '#334155'}"/>
                  <!-- Left Pan -->
                  <line x1="88" y1="78" x2="72" y2="122" stroke="#64748b" stroke-width="2.5"/>
                  <line x1="88" y1="78" x2="104" y2="122" stroke="#64748b" stroke-width="2.5"/>
                  <path d="M46,122 Q88,144 130,122 Z" fill="#fde68a" stroke="#d97706" stroke-width="2.5"/>
                  <text x="88" y="114" text-anchor="middle" font-size="38">${q.item.icon}</text>

                  <!-- Right Pan -->
                  <line x1="352" y1="78" x2="336" y2="122" stroke="#64748b" stroke-width="2.5"/>
                  <line x1="352" y1="78" x2="368" y2="122" stroke="#64748b" stroke-width="2.5"/>
                  <path d="M310,122 Q352,144 394,122 Z" fill="#bae6fd" stroke="#0284c7" stroke-width="2.5"/>
                  <text x="352" y="114" text-anchor="middle" font-size="18" font-weight="900" fill="#0369a1">
                    ${rightG > 0 ? formatWeight(rightG) : '空'}
                  </text>
                </g>
                <circle cx="220" cy="72" r="9" fill="#fbbf24" stroke="#b45309" stroke-width="2.5"/>
              </svg>

              <div style="font-size:15px;font-weight:900;color:${isBalanced ? 'var(--green-dark)' : 'var(--ink-body)'};">
                ${isBalanced
                  ? '✨ 天平完全水平啦！快点“称好啦”确认！'
                  : diff < 0
                    ? `左边更重（右盘还少 ${q.targetGrams - rightG} 克），再放点砝码！`
                    : `右边太重啦（多了 ${rightG - q.targetGrams} 克），点下面的已放砝码拿掉一些！`}
              </div>

              ${placed.length > 0 ? `
                <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;align-items:center;">
                  <span style="font-size:13px;font-weight:800;color:var(--ink-muted);">右盘已有（点击移除）：</span>
                  ${placed.map((w, idx) => `
                    <button class="btn-lesson-mini" data-rm="${idx}" style="min-height:30px;">⚖️ ${w.label} ×</button>
                  `).join('')}
                </div>
              ` : ''}

              <div class="weights-shelf">
                ${WEIGHTS.map((w) => `
                  <button class="weight-btn" data-g="${w.g}" data-label="${w.label}">+ ${w.label}</button>
                `).join('')}
              </div>

              <div style="display:flex;gap:12px;">
                <button id="btn-scale-clear" class="btn-3d btn-white btn-sm">🔄 清空右盘</button>
                <button id="btn-scale-check" class="btn-3d btn-green">✅ 称好啦！</button>
              </div>
            </div>
          `;

          container.querySelectorAll('.weight-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
              if (helpers.isLocked()) return;
              if (placed.length >= 8) {
                NS.Mascot.showToast('右盘放太多啦，先拿掉几个再试！');
                return;
              }
              NS.Audio.playTick();
              placed.push({ g: Number(btn.dataset.g), label: btn.dataset.label });
              renderScale();
            });
          });

          container.querySelectorAll('[data-rm]').forEach((btn) => {
            btn.addEventListener('click', () => {
              NS.Audio.playClick();
              placed.splice(Number(btn.dataset.rm), 1);
              renderScale();
            });
          });

          container.querySelector('#btn-scale-clear').addEventListener('click', () => {
            NS.Audio.playClick();
            placed.length = 0;
            renderScale();
          });

          container.querySelector('#btn-scale-check').addEventListener('click', () => {
            if (helpers.isLocked()) return;
            if (rightG === q.targetGrams) {
              helpers.onCorrect(q.explanation);
            } else {
              helpers.onWrong(q.hint);
            }
          });
        }

        renderScale();
      } else if (q.kind === 'estimate') {
        container.innerHTML = `
          <div style="text-align:center;padding:18px 28px;background:#ecfdf5;border:3px solid #6ee7b7;border-radius:24px;">
            <div style="font-size:66px;margin-bottom:8px;">${q.icon}</div>
            <div style="font-size:28px;font-weight:900;">${q.text}</div>
          </div>
          <div class="choice-grid" style="max-width:460px;">
            <button class="choice-card" data-val="克">
              <span>克 (g)</span>
              <small style="font-size:13px;color:var(--ink-muted);">较轻物品</small>
            </button>
            <button class="choice-card" data-val="千克">
              <span>千克 (kg)</span>
              <small style="font-size:13px;color:var(--ink-muted);">较重物品</small>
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
        container.innerHTML = `
          <div class="equation-banner">${q.prompt.replace('质量换算：', '')}</div>
          <div class="choice-grid">
            ${q.choices.map((c) => `
              <button class="choice-card" data-val="${c}">${c} <small style="font-size:15px;">${q.unit}</small></button>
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
