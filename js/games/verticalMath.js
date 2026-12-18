(function (root) {
  const NS = (root.MathIsland = root.MathIsland || {});
  NS.Games = NS.Games || {};

  function genAddNoCarry() {
    const a1 = NS.randInt(1, 7);
    const b1 = NS.randInt(1, 8 - a1);
    const a0 = NS.randInt(1, 7);
    const b0 = NS.randInt(1, 9 - a0);
    return { a: a1 * 10 + a0, b: b1 * 10 + b0, op: '+', needsRegroup: false };
  }

  function genSubNoBorrow() {
    const a1 = NS.randInt(3, 9);
    const b1 = NS.randInt(1, a1 - 1);
    const a0 = NS.randInt(2, 9);
    const b0 = NS.randInt(1, a0 - 1);
    return { a: a1 * 10 + a0, b: b1 * 10 + b0, op: '-', needsRegroup: false };
  }

  function genAddCarry() {
    const a1 = NS.randInt(1, 6);
    const b1 = NS.randInt(1, 8 - a1);
    const a0 = NS.randInt(3, 9);
    const b0 = NS.randInt(10 - a0, 9);
    return { a: a1 * 10 + a0, b: b1 * 10 + b0, op: '+', needsRegroup: true };
  }

  function genSubBorrow() {
    const a1 = NS.randInt(4, 9);
    const b1 = NS.randInt(1, a1 - 2);
    const a0 = NS.randInt(0, 6);
    const b0 = NS.randInt(a0 + 1, 9);
    return { a: a1 * 10 + a0, b: b1 * 10 + b0, op: '-', needsRegroup: true };
  }

  NS.Games['vertical-math'] = {
    generateQuestions(level, count = 5) {
      const list = [];
      for (let i = 0; i < count; i++) {
        let p;
        if (level === 1) {
          p = i % 2 === 0 ? genAddNoCarry() : genSubNoBorrow();
        } else if (level === 2) {
          p = genAddCarry();
        } else {
          p = i === 0 ? genAddCarry() : genSubBorrow();
        }
        const answer = p.op === '+' ? p.a + p.b : p.a - p.b;
        const opWord = p.op === '+' ? '加' : '减';
        const regroupHint = p.needsRegroup
          ? (p.op === '+' ? '个位满十啦，记得点亮“进 1”按钮向十位进 1！' : '个位不够减，记得点亮“借 1 当 10”向十位借 1！')
          : '先算个位，再算十位，相同数位对齐哦！';

        list.push({
          a: p.a,
          b: p.b,
          op: p.op,
          answer,
          needsRegroup: p.needsRegroup,
          prompt: `帮火箭填入竖式结果：${p.a} ${p.op} ${p.b} = ?`,
          speakText: `${p.a} ${opWord} ${p.b} 等于几？先算个位，再算十位！`,
          subhint: regroupHint,
          answerText: `${answer}`,
          explanation: `${p.a} ${p.op} ${p.b} = ${answer}。${regroupHint}`,
          hint: regroupHint
        });
      }
      return list;
    },

    renderQuestion(container, q, helpers) {
      const aT = Math.floor(q.a / 10);
      const aO = q.a % 10;
      const bT = Math.floor(q.b / 10);
      const bO = q.b % 10;

      let activeSlot = 'ones'; // Always encourage ones first!
      let onesVal = '';
      let tensVal = '';
      let regroupOn = false;

      function renderBlocksHtml() {
        const showAT = q.op === '-' && regroupOn ? aT - 1 : aT;
        const showAO = q.op === '-' && regroupOn ? aO + 10 : aO;
        const rods = (n) => Array.from({ length: Math.max(0, n) }, () => '<span class="ten-rod"></span>').join('');
        const cubes = (n) => Array.from({ length: Math.max(0, n) }, () => '<span class="one-cube"></span>').join('');

        return `
          <div style="font-size:13px;font-weight:900;color:var(--ink-muted);">🧱 小棒方块可视化（十位金条 + 个位蓝块）</div>
          <div>
            <div style="font-size:13px;font-weight:800;margin-bottom:4px;">${q.a}${q.op === '-' && regroupOn ? `（借 1 当 10 → ${showAT}十 ${showAO}个）` : ''}</div>
            <div class="blocks-row">${rods(showAT)}<span style="width:10px;"></span>${cubes(showAO)}</div>
          </div>
          <div>
            <div style="font-size:13px;font-weight:800;margin-bottom:4px;">${q.op === '+' ? '加上' : '减去'} ${q.b}</div>
            <div class="blocks-row">${rods(bT)}<span style="width:10px;"></span>${cubes(bO)}</div>
          </div>
          ${q.op === '+' && regroupOn ? `<div style="font-size:13px;font-weight:900;color:#b45309;background:#fef3c7;padding:6px 10px;border-radius:10px;">✨ 10 个小蓝块已合并成 1 根金条，进到十位！</div>` : ''}
        `;
      }

      container.innerHTML = `
        <div class="vertical-rocket-layout">
          <div id="blocks-tray" class="blocks-tray">${renderBlocksHtml()}</div>

          <div class="vertical-board">
            <div class="v-grid">
              <span></span>
              <span class="v-col-head v-col-tens">十位</span>
              <span class="v-col-head v-col-ones">个位</span>

              <span></span>
              <button id="btn-regroup" class="carry-toggle-btn" title="点击切换进位或借位标记">
                ${q.op === '+' ? '+进1' : '借1当10'}
              </button>
              <span style="font-size:12px;color:#94a3b8;white-space:nowrap;">↓ 先算这里</span>

              <span></span>
              <span style="color:#fcd34d;">${aT}</span>
              <span style="color:#7dd3fc;">${aO}</span>

              <span style="color:#fb7185;">${q.op}</span>
              <span style="color:#fcd34d;">${bT}</span>
              <span style="color:#7dd3fc;">${bO}</span>

              <div class="v-divider"></div>

              <span></span>
              <button id="slot-tens" class="v-digit-btn" aria-label="十位输入框">?</button>
              <button id="slot-ones" class="v-digit-btn active" aria-label="个位输入框">?</button>
            </div>
          </div>

          <div class="rocket-pad">
            <div id="rocket-body" class="rocket-body">🚀</div>
            <button id="btn-launch-rocket" class="btn-3d btn-green" style="margin-top:12px;">🔥 点火发射！</button>
          </div>
        </div>

        <div class="num-keypad">
          ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d) => `
            <button class="key-btn" data-digit="${d}">${d}</button>
          `).join('')}
        </div>
      `;

      const slotOnes = container.querySelector('#slot-ones');
      const slotTens = container.querySelector('#slot-tens');
      const btnRegroup = container.querySelector('#btn-regroup');
      const blocksTray = container.querySelector('#blocks-tray');
      const rocketBody = container.querySelector('#rocket-body');

      function refreshUI() {
        slotOnes.textContent = onesVal === '' ? '?' : onesVal;
        slotTens.textContent = tensVal === '' ? '?' : tensVal;
        slotOnes.classList.toggle('active', activeSlot === 'ones');
        slotTens.classList.toggle('active', activeSlot === 'tens');
        btnRegroup.classList.toggle('active', regroupOn);
        blocksTray.innerHTML = renderBlocksHtml();
      }

      slotOnes.addEventListener('click', () => {
        NS.Audio.playTick();
        activeSlot = 'ones';
        refreshUI();
      });
      slotTens.addEventListener('click', () => {
        NS.Audio.playTick();
        activeSlot = 'tens';
        refreshUI();
      });
      btnRegroup.addEventListener('click', () => {
        NS.Audio.playPop();
        regroupOn = !regroupOn;
        refreshUI();
      });

      container.querySelectorAll('.key-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (helpers.isLocked()) return;
          NS.Audio.playTick();
          const d = btn.dataset.digit;
          if (activeSlot === 'ones') {
            onesVal = d;
            activeSlot = 'tens';
          } else {
            tensVal = d;
          }
          refreshUI();
        });
      });

      container.querySelector('#btn-launch-rocket').addEventListener('click', () => {
        if (helpers.isLocked()) return;
        if (onesVal === '' || tensVal === '') {
          NS.Mascot.showToast('请先把个位和十位都填好哦！');
          return;
        }
        const userAns = Number(tensVal) * 10 + Number(onesVal);
        if (userAns === q.answer) {
          rocketBody.classList.add('launched');
          NS.Audio.playRocket();
          helpers.onCorrect(`火箭成功升空！${q.a} ${q.op} ${q.b} = ${q.answer}！`);
        } else {
          const expectedOnes = q.answer % 10;
          if (Number(onesVal) !== expectedOnes) {
            activeSlot = 'ones';
            refreshUI();
            helpers.onWrong(q.op === '+'
              ? `先检查个位：${aO} + ${bO} = ${aO + bO}，个位应该写 ${expectedOnes}！`
              : (q.needsRegroup
                ? `个位 ${aO} 减 ${bO} 不够减，向十位借 1 当 10，变成 ${aO + 10} − ${bO} = ${expectedOnes}！`
                : `再算一下个位：${aO} − ${bO} = ${expectedOnes}！`));
          } else {
            activeSlot = 'tens';
            refreshUI();
            helpers.onWrong(q.needsRegroup
              ? (q.op === '+' ? '个位对了！十位别忘了加上刚才进上来的 1 哦！' : '个位对了！十位被借走了 1，记得少 1 再减哦！')
              : '个位很棒！再仔细算算十位是多少~');
          }
        }
      });
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
