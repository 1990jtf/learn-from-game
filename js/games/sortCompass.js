(function (root) {
  const NS = (root.MathIsland = root.MathIsland || {});
  NS.Games = NS.Games || {};

  // Draw crisp SVG 正 tally marks (1 to 5 strokes)
  function zhengStrokeSvg(n) {
    // 5 strokes of 正: top horiz, mid vert, mid-right horiz, left vert, bottom horiz
    return `
      <svg viewBox="0 0 36 36" width="32" height="32" style="vertical-align:middle;">
        ${n >= 1 ? '<line x1="5" y1="7" x2="31" y2="7" stroke="#0f172a" stroke-width="3.2" stroke-linecap="round"/>' : ''}
        ${n >= 2 ? '<line x1="18" y1="7" x2="18" y2="30" stroke="#0f172a" stroke-width="3.2" stroke-linecap="round"/>' : ''}
        ${n >= 3 ? '<line x1="18" y1="18" x2="30" y2="18" stroke="#0f172a" stroke-width="3.2" stroke-linecap="round"/>' : ''}
        ${n >= 4 ? '<line x1="9" y1="16" x2="9" y2="30" stroke="#0f172a" stroke-width="3.2" stroke-linecap="round"/>' : ''}
        ${n >= 5 ? '<line x1="4" y1="30" x2="32" y2="30" stroke="#0f172a" stroke-width="3.2" stroke-linecap="round"/>' : ''}
      </svg>
    `;
  }

  function renderZhengCount(total) {
    const full = Math.floor(total / 5);
    const rem = total % 5;
    let html = '';
    for (let i = 0; i < full; i++) html += zhengStrokeSvg(5);
    if (rem > 0) html += zhengStrokeSvg(rem);
    return html;
  }

  const PLACES = [
    { name: '图书馆', icon: '📚' },
    { name: '大操场', icon: '⚽' },
    { name: '香香食堂', icon: '🍱' },
    { name: '教学楼', icon: '🏫' },
    { name: '音乐室', icon: '🎵' },
    { name: '科学屋', icon: '🔬' }
  ];

  const DIR_POS = {
    '北': { row: 0, col: 1, opp: '南' },
    '南': { row: 2, col: 1, opp: '北' },
    '西': { row: 1, col: 0, opp: '东' },
    '东': { row: 1, col: 2, opp: '西' }
  };

  NS.Games['sort-compass'] = {
    generateQuestions(level, count = 5) {
      const list = [];
      if (level === 1) {
        // 正字统计
        const themes = [
          [{ label: '草莓', icon: '🍓' }, { label: '西瓜', icon: '🍉' }, { label: '香蕉', icon: '🍌' }],
          [{ label: '小狗', icon: '🐶' }, { label: '小猫', icon: '🐱' }, { label: '小兔', icon: '🐰' }],
          [{ label: '跳绳', icon: '🪢' }, { label: '踢球', icon: '⚽' }, { label: '画画', icon: '🎨' }]
        ];
        for (let i = 0; i < count; i++) {
          const items = themes[i % themes.length].map((t) => ({
            ...t,
            count: NS.randInt(4, 14)
          }));
          // Make counts distinct
          const counts = NS.shuffle([5, 7, 8, 10, 12, 13, 14]).slice(0, 3);
          items.forEach((it, idx) => { it.count = counts[idx]; });
          const target = items[i % 3];
          const choices = NS.shuffle(Array.from(new Set([
            target.count,
            target.count + 1,
            Math.max(1, target.count - 1),
            target.count + 5
          ]))).slice(0, 4);

          list.push({
            kind: 'tally',
            items,
            target,
            answer: target.count,
            choices,
            prompt: `看“正”字统计表：喜欢【${target.icon}${target.label}】的一共有几人？`,
            subhint: '记住：一个完整的“正”字正好代表 5 人！',
            answerText: `${target.count} 人`,
            explanation: `数一数${target.label}的笔画：${Math.floor(target.count / 5)} 个“正”字（${Math.floor(target.count / 5) * 5}）加上 ${target.count % 5} 笔 = ${target.count} 人！`,
            hint: '先数有几个完整的“正”字（每个算 5），再加多出来的笔画数！'
          });
        }
      } else if (level === 2) {
        // Interactive campus map (NSEW)
        const dirs = NS.shuffle(['北', '南', '西', '东', '北', '东']);
        for (let i = 0; i < count; i++) {
          const pickedPlaces = NS.shuffle(PLACES).slice(0, 4);
          const layout = {
            '北': pickedPlaces[0],
            '南': pickedPlaces[1],
            '西': pickedPlaces[2],
            '东': pickedPlaces[3]
          };
          const targetDir = dirs[i];
          const targetPlace = layout[targetDir];
          list.push({
            kind: 'campus-map',
            layout,
            targetDir,
            targetPlace,
            answer: targetPlace.name,
            prompt: `校园小导游：小栗子站在中心广场，请点出在广场【${targetDir}面】的地方！`,
            subhint: '地图口诀：上北、下南、左西、右东！',
            answerText: `${targetPlace.name}（${targetDir}面）`,
            explanation: `上北下南、左西右东，广场的${targetDir}面就是${targetPlace.name}！`,
            hint: '看指南针：上面是北，下面是南，左边是西，右边是东！'
          });
        }
      } else {
        // Level 3: relative & opposite directions + tally comparison
        const quizBank = [
          {
            prompt: '早晨太阳从【东边】升起，小栗子面向太阳站立，他的【后面】是什么方向？',
            choices: ['东', '南', '西', '北'],
            answer: '西',
            explanation: '东和西相对！面向东时，后面就是西！'
          },
          {
            prompt: '晚上北极星在【北边】，小栗子面向北极星，他的【右边】是什么方向？',
            choices: ['东', '南', '西', '北'],
            answer: '东',
            explanation: '上北下南、左西右东！面向北时，左边是西，右边是东！'
          },
          {
            prompt: '放学时小栗子面向【西边】看夕阳，他的【后面】是什么方向？',
            choices: ['东', '南', '西', '北'],
            answer: '东',
            explanation: '西和东相对，面向西，背后就是东！'
          },
          {
            prompt: '在校园地图上，图书馆在操场的【南面】，那么操场在图书馆的哪一面？',
            choices: ['东面', '南面', '西面', '北面'],
            answer: '北面',
            explanation: '位置是相对的：南对北，所以操场在图书馆的北面！'
          },
          {
            prompt: '小兔统计图形：正方形画了 2 个“正”字，圆形画了 1 个“正”字多 3 笔，正方形比圆形多几个？',
            choices: ['2 个', '3 个', '5 个', '7 个'],
            answer: '2 个',
            explanation: '正方形 2×5=10 个，圆形 5+3=8 个，10 − 8 = 2 个！'
          }
        ];
        NS.shuffle(quizBank).slice(0, count).forEach((item) => {
          list.push({
            kind: 'direction-quiz',
            ...item,
            subhint: '可以在心里画一个十字指南针：上北、下南、左西、右东！',
            answerText: item.answer,
            hint: '记住：东与西相对，南与北相对；地图上北下南，左西右东！',
            mistakeOptions: item.choices
          });
        });
      }
      return list;
    },

    renderQuestion(container, q, helpers) {
      if (q.kind === 'tally') {
        container.innerHTML = `
          <div class="tally-board">
            ${q.items.map((it) => `
              <div class="tally-card" style="${it.label === q.target.label ? 'border-color:var(--blue);background:#f0f9ff;' : ''}">
                <div style="font-size:28px;">${it.icon} ${it.label}</div>
                <div style="margin-top:8px;min-height:38px;">${renderZhengCount(it.count)}</div>
              </div>
            `).join('')}
          </div>
          <div class="choice-grid">
            ${q.choices.map((c) => `
              <button class="choice-card" data-val="${c}">${c} 人</button>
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
      } else if (q.kind === 'campus-map') {
        const cellAt = (r, c) => {
          if (r === 1 && c === 1) {
            return `<div class="map-cell is-center"><span style="font-size:28px;">🦊</span><span>中心广场</span></div>`;
          }
          for (const dir of Object.keys(DIR_POS)) {
            if (DIR_POS[dir].row === r && DIR_POS[dir].col === c) {
              const p = q.layout[dir];
              return `
                <button class="map-cell is-target" data-dir="${dir}">
                  <span style="font-size:30px;">${p.icon}</span>
                  <span>${p.name}</span>
                </button>
              `;
            }
          }
          if (r === 0 && c === 2) {
            return `
              <div class="map-cell is-empty" style="font-size:13px;color:#0f766e;">
                <div style="font-size:22px;">⬆️ 北</div>
                <div>西 ⬅️ ➡️ 东</div>
              </div>
            `;
          }
          return `<div class="map-cell is-empty"></div>`;
        };

        let gridHtml = '';
        for (let r = 0; r < 3; r++) {
          for (let c = 0; c < 3; c++) gridHtml += cellAt(r, c);
        }

        container.innerHTML = `<div class="compass-map-grid">${gridHtml}</div>`;

        container.querySelectorAll('.map-cell.is-target').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (helpers.isLocked()) return;
            if (btn.dataset.dir === q.targetDir) {
              btn.style.background = '#dcfce7';
              btn.style.borderColor = '#22c55e';
              helpers.onCorrect(q.explanation);
            } else {
              btn.style.background = '#ffe4e6';
              btn.style.borderColor = '#fb7185';
              helpers.onWrong(`那是广场的【${btn.dataset.dir}面】，题目要找【${q.targetDir}面】哦！`);
            }
          });
        });
      } else {
        container.innerHTML = `
          <div style="font-size:48px;background:#ccfbf1;padding:14px 28px;border-radius:24px;border:3px solid #5eead4;">
            🧭 上北 · 下南 · 左西 · 右东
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
      }
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
