(function (root) {
  const NS = (root.MathIsland = root.MathIsland || {});
  NS.Games = NS.Games || {};

  const CN_D = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];

  function numberToChinese(num) {
    if (num === 0) return '零';
    if (num >= 10 && num < 20) {
      return '十' + (num % 10 === 0 ? '' : CN_D[num % 10]);
    }
    const units = ['', '十', '百', '千'];
    const digits = String(num).split('').map(Number);
    const len = digits.length;
    let res = '';
    let zeroFlag = false;
    for (let i = 0; i < len; i++) {
      const d = digits[i];
      const pos = len - 1 - i;
      if (d === 0) {
        zeroFlag = true;
      } else {
        if (zeroFlag) {
          res += '零';
          zeroFlag = false;
        }
        res += CN_D[d] + units[pos];
      }
    }
    return res;
  }

  NS.Games['place-value-tower'] = {
    numberToChinese,

    generateQuestions(level, count = 5) {
      const list = [];
      if (level === 1) {
        // 3-digit numbers on the bead abacus
        const pool = NS.shuffle([235, 418, 605, 340, 726, 509, 860]).slice(0, count);
        pool.forEach((n) => {
          const cn = numberToChinese(n);
          list.push({
            kind: 'abacus',
            target: n,
            prompt: `拨动魔法计数器：请拨出【${cn}】！`,
            subhint: '哪一位上是几，就拨几颗珠子；哪一位是零，就一颗也不拨！',
            answerText: `${n}（${cn}）`,
            explanation: `千位 ${Math.floor(n / 1000)}、百位 ${Math.floor((n % 1000) / 100)}、十位 ${Math.floor((n % 100) / 10)}、个位 ${n % 10}，合起来就是 ${n}！`,
            hint: `把“${cn}”拆成几个百、几个十、几个一，再分别点“+”拨珠子！`
          });
        });
      } else if (level === 2) {
        // 4-digit numbers with tricky zeros!
        const pool = NS.shuffle([3040, 5008, 2600, 4072, 1009, 7305, 8050]).slice(0, count);
        pool.forEach((n) => {
          const cn = numberToChinese(n);
          list.push({
            kind: 'abacus',
            target: n,
            prompt: `万数大挑战：请在计数器上拨出【${cn}】！`,
            subhint: '小心中间的“零”！没有珠子的数位要留空（0 占位）哦！',
            answerText: `${n}（${cn}）`,
            explanation: `${cn} 写作 ${n}：${Math.floor(n / 1000)} 个千、${Math.floor((n % 1000) / 100)} 个百、${Math.floor((n % 100) / 10)} 个十、${n % 10} 个一！`,
            hint: `读一读“${cn}”，看看千位、百位、十位、个位分别有几颗珠子！`
          });
        });
      } else {
        // Level 3: Compare numbers + whole hundreds/thousands arithmetic
        const pairs = [
          [999, 1000, '<', '四位数一定大于三位数！1000 有四位，999 只有三位！'],
          [3089, 3809, '<', '位数相同从高位比：千位都是 3，百位 0 < 8，所以 3089 < 3809！'],
          [5600, 5060, '>', '千位都是 5，百位 6 > 0，所以 5600 > 5060！'],
          [4205, 4205, '=', '千位、百位、十位、个位完全一样，它们相等！'],
          [7120, 6999, '>', '先比最高位千位：7 > 6，所以 7120 > 6999！']
        ];
        NS.shuffle(pairs).slice(0, count).forEach(([a, b, sym, exp]) => {
          list.push({
            kind: 'compare',
            a,
            b,
            answer: sym,
            prompt: `宝藏比大小：${a} ○ ${b}，圆圈里应该填什么符号？`,
            subhint: '秘诀：先比位数，位数相同再从最高的千位往右一位一位比！',
            answerText: `${a} ${sym} ${b}`,
            explanation: exp,
            hint: '先数各有几位；位数相同就从最左边的千位开始比！'
          });
        });
      }
      return list;
    },

    renderQuestion(container, q, helpers) {
      if (q.kind === 'abacus') {
        const digits = [0, 0, 0, 0]; // [千, 百, 十, 个]
        const meta = [
          { label: '千位', color: 'var(--pv-thousands)' },
          { label: '百位', color: 'var(--pv-hundreds)' },
          { label: '十位', color: 'var(--pv-tens)' },
          { label: '个位', color: 'var(--pv-ones)' }
        ];

        function renderAbacus() {
          const curVal = digits[0] * 1000 + digits[1] * 100 + digits[2] * 10 + digits[3];
          container.innerHTML = `
            <div style="font-size:20px;font-weight:900;color:var(--purple-dark);background:#ede9fe;padding:8px 20px;border-radius:999px;">
              当前计数器显示：<span class="num-font" style="font-size:26px;color:var(--ink-dark);">${curVal}</span>
              （${numberToChinese(curVal)}）
            </div>

            <div class="abacus-frame">
              ${meta.map((m, idx) => `
                <div class="abacus-col">
                  <div class="abacus-rod">
                    ${Array.from({ length: digits[idx] }, () => `
                      <div class="abacus-bead" style="background:${m.color};"></div>
                    `).join('')}
                  </div>
                  <div class="abacus-digit">${digits[idx]}</div>
                  <span class="abacus-label" style="background:${m.color};">${m.label}</span>
                  <div class="abacus-btns">
                    <button class="abacus-mini-btn" data-act="sub" data-idx="${idx}">−</button>
                    <button class="abacus-mini-btn" data-act="add" data-idx="${idx}">+</button>
                  </div>
                </div>
              `).join('')}
            </div>

            <div style="display:flex;gap:12px;">
              <button id="btn-abacus-clear" class="btn-3d btn-white btn-sm">🔄 清零</button>
              <button id="btn-abacus-ok" class="btn-3d btn-green">✅ 拨好啦！</button>
            </div>
          `;

          container.querySelectorAll('.abacus-mini-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
              if (helpers.isLocked()) return;
              const idx = Number(btn.dataset.idx);
              NS.Audio.playTick();
              if (btn.dataset.act === 'add') {
                digits[idx] = Math.min(9, digits[idx] + 1);
              } else {
                digits[idx] = Math.max(0, digits[idx] - 1);
              }
              renderAbacus();
            });
          });

          container.querySelector('#btn-abacus-clear').addEventListener('click', () => {
            NS.Audio.playClick();
            digits.fill(0);
            renderAbacus();
          });

          container.querySelector('#btn-abacus-ok').addEventListener('click', () => {
            if (helpers.isLocked()) return;
            const val = digits[0] * 1000 + digits[1] * 100 + digits[2] * 10 + digits[3];
            if (val === q.target) {
              helpers.onCorrect(q.explanation);
            } else {
              helpers.onWrong(`你现在拨的是 ${val}（${numberToChinese(val)}），目标可是【${numberToChinese(q.target)}】哦！`);
            }
          });
        }

        renderAbacus();
      } else {
        container.innerHTML = `
          <div class="equation-banner" style="font-size:44px;">
            <span style="color:#0369a1;">${q.a}</span>
            <span class="blank-slot active" style="border-radius:50%;">○</span>
            <span style="color:#7c3aed;">${q.b}</span>
          </div>
          <div class="choice-grid" style="max-width:460px;">
            <button class="choice-card" data-val=">" style="font-size:36px;">&gt;<small style="font-size:13px;">大于</small></button>
            <button class="choice-card" data-val="<" style="font-size:36px;">&lt;<small style="font-size:13px;">小于</small></button>
            <button class="choice-card" data-val="=" style="font-size:36px;">=<small style="font-size:13px;">等于</small></button>
          </div>
        `;
        container.querySelectorAll('.choice-card').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (helpers.isLocked()) return;
            if (btn.dataset.val === q.answer) {
              btn.classList.add('correct');
              const slot = container.querySelector('.blank-slot');
              if (slot) slot.textContent = q.answer;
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
