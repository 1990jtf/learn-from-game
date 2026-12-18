(function (root) {
  const NS = (root.MathIsland = root.MathIsland || {});
  NS.Games = NS.Games || {};

  const CN_NUM = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
  const FRUITS = ['🍓', '🍎', '🍊', '🍇', '🍑', '⭐'];
  const BUBBLE_COLORS = [
    ['#bae6fd', '#0ea5e9'],
    ['#fbcfe8', '#ec4899'],
    ['#fde68a', '#f59e0b'],
    ['#bbf7d0', '#22c55e'],
    ['#ddd6fe', '#8b5cf6']
  ];

  function rhymeText(a, b) {
    const x = Math.min(a, b);
    const y = Math.max(a, b);
    const prod = x * y;
    let pStr;
    if (prod < 10) {
      pStr = '得' + CN_NUM[prod];
    } else if (prod === 10) {
      pStr = '一十';
    } else {
      const t = Math.floor(prod / 10);
      const o = prod % 10;
      pStr = (t === 1 ? '十' : CN_NUM[t] + '十') + (o === 0 ? '' : CN_NUM[o]);
    }
    return `${CN_NUM[x]}${CN_NUM[y]}${pStr}`;
  }

  function makeBubbleChoices(answer, a, b) {
    const set = new Set([answer]);
    const candidates = [
      answer + a,
      answer - a,
      answer + b,
      answer - b,
      answer + 1,
      answer - 1,
      answer + 2,
      answer + 10
    ];
    for (const c of NS.shuffle(candidates)) {
      if (set.size >= 4) break;
      if (c > 0 && c !== answer) set.add(c);
    }
    while (set.size < 4) set.add(NS.randInt(Math.max(2, answer - 8), answer + 8));
    return NS.shuffle(Array.from(set));
  }

  NS.Games['multiply-bubble'] = {
    rhymeText,

    generateQuestions(level, count = 5) {
      const list = [];
      const seen = new Set();

      for (let i = 0; i < count; i++) {
        if (level === 1) {
          let a, b;
          do {
            a = NS.randInt(2, 6);
            b = NS.randInt(2, 6);
          } while (seen.has(`${a}x${b}`) && seen.size < 20);
          seen.add(`${a}x${b}`);
          const ans = a * b;
          const fruit = FRUITS[i % FRUITS.length];
          const rhyme = rhymeText(a, b);
          list.push({
            kind: 'array',
            a,
            b,
            fruit,
            answer: ans,
            rhyme,
            choices: makeBubbleChoices(ans, a, b),
            prompt: `数一数一共有几个${fruit}？ ${a} × ${b} = ?`,
            speakText: `${a} 行，每行 ${b} 个，${a} 乘以 ${b} 等于几？`,
            subhint: `共 ${a} 排，每排 ${b} 个，也就是 ${a} 个 ${b} 相加！`,
            answerText: `${ans}`,
            explanation: `乘法口诀“${rhyme}”，${a} × ${b} = ${ans}！`,
            hint: `想想乘法口诀：${CN_NUM[Math.min(a, b)]}${CN_NUM[Math.max(a, b)]}（？）`
          });
        } else if (level === 2) {
          let a, b;
          do {
            a = NS.randInt(6, 9);
            b = NS.randInt(3, 9);
          } while (seen.has(`${a}x${b}`) && seen.size < 25);
          seen.add(`${a}x${b}`);
          const ans = a * b;
          const rhyme = rhymeText(a, b);
          list.push({
            kind: 'bubble',
            a,
            b,
            answer: ans,
            rhyme,
            choices: makeBubbleChoices(ans, a, b),
            prompt: `戳破正确答案的魔法泡泡：${a} × ${b} = ?`,
            subhint: '背一背 7~9 的乘法口诀，也可以点右上角“📜口诀表”！',
            answerText: `${ans}`,
            explanation: `口诀“${rhyme}”，所以 ${a} × ${b} = ${ans}！`,
            hint: `想一想口诀：${CN_NUM[Math.min(a, b)]}${CN_NUM[Math.max(a, b)]}是多少呢？`
          });
        } else {
          // Level 3: 乘加 / 乘减
          const a = NS.randInt(3, 9);
          const b = NS.randInt(3, 8);
          const prod = a * b;
          const isAdd = i % 2 === 0;
          const c = isAdd ? NS.randInt(2, 9) : NS.randInt(2, Math.min(9, prod - 2));
          const ans = isAdd ? prod + c : prod - c;
          const op = isAdd ? '+' : '−';
          const rhyme = rhymeText(a, b);
          list.push({
            kind: 'mul-mix',
            a,
            b,
            c,
            op,
            prod,
            answer: ans,
            rhyme,
            choices: makeBubbleChoices(ans, a, c),
            prompt: `乘加乘减大挑战：${a} × ${b} ${op} ${c} = ?`,
            subhint: '小秘诀：先算乘法，再算加减法！',
            answerText: `${ans}`,
            explanation: `先算 ${a} × ${b} = ${prod}（${rhyme}），再算 ${prod} ${op} ${c} = ${ans}！`,
            hint: `先把乘法算出来：${a} × ${b} = ${prod}，然后再 ${op} ${c}！`
          });
        }
      }
      return list;
    },

    renderQuestion(container, q, helpers) {
      let visualHtml = '';
      if (q.kind === 'array') {
        const rows = Array.from({ length: q.a }, (_, r) => `
          <div class="array-row">
            <span class="array-row-idx">第 ${r + 1} 排</span>
            ${Array.from({ length: q.b }, () => `<span class="array-item">${q.fruit}</span>`).join('')}
            <span style="margin-left:auto;font-size:13px;font-weight:800;color:#64748b;">共 ${(r + 1) * q.b} 个</span>
          </div>
        `).join('');
        visualHtml = `
          <div class="array-grid-box">${rows}</div>
          <div class="equation-banner">${q.a} × ${q.b} = <span class="blank-slot active">?</span></div>
        `;
      } else if (q.kind === 'bubble') {
        visualHtml = `
          <div class="equation-banner" style="font-size:48px;">
            ${q.a} × ${q.b} = <span class="blank-slot active">?</span>
          </div>
        `;
      } else {
        visualHtml = `
          <div class="equation-banner">
            <span style="background:#fce7f3;color:#be185d;padding:4px 12px;border-radius:12px;">${q.a} × ${q.b}</span>
            <span>${q.op}</span>
            <span>${q.c}</span>
            <span>=</span>
            <span class="blank-slot active">?</span>
          </div>
        `;
      }

      container.innerHTML = `
        ${visualHtml}
        <div class="bubble-arena">
          ${q.choices.map((c, idx) => {
            const [light, main] = BUBBLE_COLORS[idx % BUBBLE_COLORS.length];
            return `
              <button class="math-bubble" data-val="${c}"
                style="--bub-light:${light};--bub-main:${main};animation-delay:${idx * 0.35}s;">
                ${c}
              </button>
            `;
          }).join('')}
        </div>
      `;

      container.querySelectorAll('.math-bubble').forEach((bub) => {
        bub.addEventListener('click', () => {
          if (helpers.isLocked()) return;
          const val = Number(bub.dataset.val);
          if (val === q.answer) {
            bub.classList.add('popped');
            NS.Audio.playPop();
            const slot = container.querySelector('.blank-slot');
            if (slot) slot.textContent = q.answer;
            helpers.onCorrect(q.explanation);
          } else {
            bub.classList.add('anim-wiggle');
            setTimeout(() => bub.classList.remove('anim-wiggle'), 400);
            helpers.onWrong(q.hint);
          }
        });
      });
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
