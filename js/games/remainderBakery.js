(function (root) {
  const NS = (root.MathIsland = root.MathIsland || {});
  NS.Games = NS.Games || {};

  const TREATS = [
    { icon: '🧁', name: '纸杯蛋糕' },
    { icon: '🍪', name: '黄油曲奇' },
    { icon: '🍩', name: '甜甜圈' },
    { icon: '🥐', name: '牛角包' }
  ];

  NS.Games['remainder-bakery'] = {
    generateQuestions(level, count = 5) {
      const list = [];
      if (level === 1) {
        for (let i = 0; i < count; i++) {
          const treat = TREATS[i % TREATS.length];
          const boxSize = NS.randInt(3, 5);
          const quotient = NS.randInt(2, 4);
          const remainder = NS.randInt(1, boxSize - 1);
          const total = boxSize * quotient + remainder;
          list.push({
            kind: 'pack-boxes',
            treat,
            total,
            divisor: boxSize,
            quotient,
            remainder,
            prompt: `有 ${total} 个${treat.name}，每盒装 ${boxSize} 个，能装满几盒？还剩几个？`,
            subhint: '先点“装满一盒”亲手打包，看最后盘子里剩下几个！',
            answerText: `${quotient} 盒 …… ${remainder} 个`,
            explanation: `${total} ÷ ${boxSize} = ${quotient}（盒）…… ${remainder}（个）。余数 ${remainder} 小于除数 ${boxSize}！`,
            hint: `点“装满一盒”直到盘子里的${treat.name}少于 ${boxSize} 个，再数装了多少盒、剩了几个！`
          });
        }
      } else if (level === 2) {
        for (let i = 0; i < count; i++) {
          const divisor = NS.randInt(4, 9);
          const quotient = NS.randInt(3, 8);
          const remainder = NS.randInt(1, divisor - 1);
          const dividend = divisor * quotient + remainder;
          list.push({
            kind: 'calc-rem',
            dividend,
            divisor,
            quotient,
            remainder,
            prompt: `算一算有余数的除法：${dividend} ÷ ${divisor} = ( ? ) …… ( ? )`,
            subhint: `想 ${divisor} 的乘法口诀：谁乘 ${divisor} 最接近 ${dividend} 且不超过它？`,
            answerText: `${quotient} …… ${remainder}`,
            explanation: `${quotient} × ${divisor} = ${quotient * divisor}，${dividend} − ${quotient * divisor} = ${remainder}，且余数 ${remainder} < ${divisor}！`,
            hint: `记住两件事：商 × ${divisor} 不能超过 ${dividend}，而且余数必须小于 ${divisor}！`
          });
        }
      } else {
        // Level 3: Remainder < Divisor rule & Boat/Bus rounding-up problems!
        const scenarios = [];
        const d1 = NS.randInt(5, 9);
        scenarios.push({
          kind: 'rule-choice',
          prompt: `神奇定律题：在一个除法算式里，除数是 ${d1}，余数最大只能是几？`,
          choices: [d1 - 2, d1 - 1, d1, d1 + 1],
          answer: d1 - 1,
          answerText: `${d1 - 1}`,
          explanation: `铁律：余数必须比除数小！除数是 ${d1}，所以余数最大是 ${d1 - 1}！`,
          hint: '记住铁律：余数必须严格小于除数哦！'
        });

        const r2 = NS.randInt(4, 7);
        scenarios.push({
          kind: 'rule-choice',
          prompt: `神奇定律题：在 □ ÷ ☆ = 6 …… ${r2} 中，除数 ☆ 最小是多少？`,
          choices: [r2 - 1, r2, r2 + 1, r2 + 2],
          answer: r2 + 1,
          answerText: `${r2 + 1}`,
          explanation: `除数必须比余数大！余数是 ${r2}，所以除数最小是 ${r2 + 1}！`,
          hint: '余数比除数小，反过来说除数必须比余数大！'
        });

        // 3 boat/car "进一法" story problems
        for (let k = 0; k < 3; k++) {
          const cap = NS.randInt(4, 6);
          const full = NS.randInt(3, 5);
          const rem = NS.randInt(1, cap - 1);
          const kids = cap * full + rem;
          const need = full + 1;
          scenarios.push({
            kind: 'rule-choice',
            prompt: `租船大挑战：${kids} 只小动物去划船，每条船最多坐 ${cap} 只，至少要租几条船？`,
            choices: [full - 1, full, need, need + 1],
            answer: need,
            answerText: `${need} 条船`,
            explanation: `${kids} ÷ ${cap} = ${full}（条）…… ${rem}（只），剩下的 ${rem} 只小动物也要坐 1 条船，所以至少要 ${full} + 1 = ${need} 条船！`,
            hint: `先算 ${kids} ÷ ${cap} = ${full} 条余 ${rem} 只。剩下的 ${rem} 只小动物能丢在岸边吗？要多租 1 条船哦！`
          });
        }
        return NS.shuffle(scenarios).slice(0, count);
      }
      return list;
    },

    renderQuestion(container, q, helpers) {
      if (q.kind === 'pack-boxes' || q.kind === 'calc-rem') {
        let packedBoxes = 0;
        let activeSlot = 'q';
        let qVal = '';
        let rVal = '';

        function renderBakery() {
          const leftOnTray = q.kind === 'pack-boxes' ? q.total - packedBoxes * q.divisor : 0;
          const canPack = q.kind === 'pack-boxes' && leftOnTray >= q.divisor;

          container.innerHTML = `
            ${q.kind === 'pack-boxes' ? `
              <div class="items-pool">
                ${Array.from({ length: leftOnTray }, () => `<span class="food-token">${q.treat.icon}</span>`).join('')}
                ${!canPack ? `<div style="width:100%;text-align:center;font-size:14px;font-weight:900;color:#be123c;margin-top:6px;">
                  ✨ 盘子里只剩 ${leftOnTray} 个（比 ${q.divisor} 少），不能再装满一盒啦！这就是余数！
                </div>` : ''}
              </div>
              <div style="display:flex;gap:10px;justify-content:center;">
                <button id="btn-pack-box" class="btn-3d btn-coral btn-sm" ${!canPack ? 'disabled' : ''}>
                  📦 装满一盒（${q.divisor} 个）
                </button>
                <button id="btn-reset-pack" class="btn-lesson-mini">🔄 倒出来重装</button>
              </div>
              <div class="baskets-row">
                ${Array.from({ length: packedBoxes }, (_, idx) => `
                  <div class="picnic-basket" style="min-height:86px;border-color:#fda4af;box-shadow:0 5px 0 #fb7185;">
                    <span style="font-size:12px;font-weight:900;color:#be123c;">第 ${idx + 1} 盒</span>
                    <div>${q.treat.icon.repeat(q.divisor)}</div>
                  </div>
                `).join('')}
              </div>
            ` : ''}

            <div class="equation-banner" style="font-size:34px;">
              <span>${q.kind === 'pack-boxes' ? q.total : q.dividend} ÷ ${q.divisor} =</span>
              <button id="slot-q" class="blank-slot ${activeSlot === 'q' ? 'active' : 'filled'}">${qVal === '' ? '?' : qVal}</button>
              <span style="font-size:24px;color:var(--coral-dark);">……</span>
              <button id="slot-r" class="blank-slot ${activeSlot === 'r' ? 'active' : 'filled'}">${rVal === '' ? '?' : rVal}</button>
            </div>

            <div class="num-keypad">
              ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d) => `
                <button class="key-btn" data-d="${d}">${d}</button>
              `).join('')}
            </div>

            <button id="btn-check-rem" class="btn-3d btn-green">✅ 检查答案</button>
          `;

          if (q.kind === 'pack-boxes') {
            container.querySelector('#btn-pack-box').addEventListener('click', () => {
              if (!canPack) return;
              NS.Audio.playPop();
              packedBoxes += 1;
              renderBakery();
            });
            container.querySelector('#btn-reset-pack').addEventListener('click', () => {
              NS.Audio.playClick();
              packedBoxes = 0;
              renderBakery();
            });
          }

          container.querySelector('#slot-q').addEventListener('click', () => {
            NS.Audio.playTick();
            activeSlot = 'q';
            renderBakery();
          });
          container.querySelector('#slot-r').addEventListener('click', () => {
            NS.Audio.playTick();
            activeSlot = 'r';
            renderBakery();
          });

          container.querySelectorAll('.key-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
              if (helpers.isLocked()) return;
              NS.Audio.playTick();
              if (activeSlot === 'q') {
                qVal = btn.dataset.d;
                activeSlot = 'r';
              } else {
                rVal = btn.dataset.d;
              }
              renderBakery();
            });
          });

          container.querySelector('#btn-check-rem').addEventListener('click', () => {
            if (helpers.isLocked()) return;
            if (qVal === '' || rVal === '') {
              NS.Mascot.showToast('请把商和余数两个空都填上哦！');
              return;
            }
            const uq = Number(qVal);
            const ur = Number(rVal);
            if (uq === q.quotient && ur === q.remainder) {
              helpers.onCorrect(q.explanation);
            } else if (ur >= q.divisor) {
              helpers.onWrong(`注意铁律！余数 ${ur} 比除数 ${q.divisor} 还大（或一样大），说明商可以更大哦！`);
            } else {
              helpers.onWrong(q.hint);
            }
          });
        }

        renderBakery();
      } else {
        container.innerHTML = `
          <div style="font-size:48px;background:#ffe4e6;padding:14px 28px;border-radius:24px;border:3px solid #fda4af;">
            🚣 余数 &lt; 除数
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
