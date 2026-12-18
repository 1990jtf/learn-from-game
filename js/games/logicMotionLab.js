(function (root) {
  const NS = (root.MathIsland = root.MathIsland || {});
  NS.Games = NS.Games || {};

  // 5 rows x 3 left cols (mirror to right 3 cols)
  const SYM_PATTERNS = [
    { name: '爱心', left: [[0, 1], [1, 0], [1, 2], [2, 0], [3, 1], [4, 2]] },
    { name: '小树', left: [[0, 2], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2], [3, 2], [4, 2]] },
    { name: '蝴蝶', left: [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2], [3, 1], [3, 2], [4, 0]] },
    { name: '皇冠', left: [[0, 0], [1, 0], [1, 2], [2, 0], [2, 1], [2, 2], [3, 0], [3, 1], [3, 2]] }
  ];

  const MOTION_SCENES = [
    { name: '升降电梯上下移动', emoji: '🛗', anim: 'anim-slide-v', answer: '平移', explain: '电梯沿直线上下移动，方向不变，是平移现象！' },
    { name: '彩色大风车转动', emoji: '🎡', anim: 'anim-spin', answer: '旋转', explain: '摩天轮/风车绕着中心点不停转动，是旋转现象！' },
    { name: '小汽车笔直向前开', emoji: '🚗', anim: 'anim-slide-h', answer: '平移', explain: '车身沿直线水平移动，是平移现象！' },
    { name: '风车叶片呼呼转', emoji: '🌀', anim: 'anim-spin', answer: '旋转', explain: '叶片绕着轴心转动，是旋转现象！' },
    { name: '推拉窗户左右滑动', emoji: '🪟', anim: 'anim-slide-h', answer: '平移', explain: '推拉窗沿轨道直直移动，是平移现象！' }
  ];

  const COMBO_BANK = [
    {
      prompt: '穿衣搭配：有 2 顶帽子（🎩🧢）和 3 件上衣（👕👚🧥），每次选 1 顶帽子配 1 件上衣，共有几种穿法？',
      choices: [5, 6, 8, 9],
      answer: 6,
      visual: '🎩 🧢  ×  👕 👚 🧥',
      explanation: '每顶帽子可以配 3 件上衣，2 × 3 = 6 种不同穿法！',
      hint: '把第一顶帽子分别配 3 件衣服（3种），第二顶帽子再配 3 件衣服（3种），合起来是 2 × 3！'
    },
    {
      prompt: '数字搭配：用数字卡片【2、5、8】组成十位和个位不同的两位数，一共能组成几个？',
      choices: [3, 4, 6, 9],
      answer: 6,
      visual: '卡片：2️⃣  5️⃣  8️⃣',
      explanation: '有序固定十位：25、28、52、58、82、85，一共 6 个两位数！',
      hint: '先固定 2 在十位有 25、28；再固定 5 在十位有 52、58；再固定 8 在十位有 82、85！'
    },
    {
      prompt: '陷阱搭配：用数字【0、3、7】组成不同的两位数（0 不能放在十位），能组成几个？',
      choices: [2, 4, 6, 3],
      answer: 4,
      visual: '卡片：0️⃣  3️⃣  7️⃣（0不能在首位）',
      explanation: '十位只能是 3 或 7：30、37、70、73，一共 4 个！',
      hint: '0 不能做最高位！十位选 3 有 30、37；十位选 7 有 70、73！'
    },
    {
      prompt: '握手问题：小兔、小熊、小猫 3 位好朋友见面，每两人握一次手，一共要握几次手？',
      choices: [2, 3, 4, 6],
      answer: 3,
      visual: '🐰  🤝  🐻  🤝  🐱',
      explanation: '兔-熊、兔-猫、熊-猫，一共 3 次（握手和顺序无关哦）！',
      hint: '小兔和熊、猫握 2 次，小熊和小猫再握 1 次，2 + 1 = 3 次！'
    },
    {
      prompt: '早餐搭配：有 3 种主食（包子、油条、面包）和 2 种饮料（牛奶、豆浆），各选一种有几种搭配？',
      choices: [5, 6, 7, 8],
      answer: 6,
      visual: '🥟🥖🍞  ×  🥛🧋',
      explanation: '3 × 2 = 6 种营养早餐搭配！',
      hint: '每种主食都可以配 2 种饮料，一共 3 × 2 种！'
    }
  ];

  const LOGIC_BANK = [
    {
      names: ['小兔 🐰', '小熊 🐻', '小猫 🐱'],
      items: ['语文书', '数学书', '美术书'],
      clues: [
        '线索①：小兔说：“我拿的是语文书。”',
        '线索②：小熊说：“我拿的不是数学书。”'
      ],
      question: '请问：【小猫 🐱】拿的是什么书？',
      answer: '数学书',
      explanation: '小兔拿语文书 → 剩下数学和美术；小熊不拿数学，所以小熊拿美术书 → 最后小猫拿数学书！',
      hint: '先在表格里把小兔-语文打 ✓，小熊-数学打 ✗，一眼就能看出小猫拿什么！'
    },
    {
      names: ['红队 🔴', '蓝队 🔵', '黄队 🟡'],
      items: ['第一名', '第二名', '第三名'],
      clues: [
        '线索①：蓝队说：“我们获得了第一名！”',
        '线索②：红队说：“我们不是第三名。”'
      ],
      question: '请问：【黄队 🟡】获得了第几名？',
      answer: '第三名',
      explanation: '蓝队第一名；红队不是第三名所以是第二名；剩下的黄队就是第三名！',
      hint: '先把蓝队标为第一名，再排除红队的第三名，看看黄队剩哪一个！'
    },
    {
      names: ['小狗 🐶', '小羊 🐑', '小猴 🐵'],
      items: ['苹果', '香蕉', '西瓜'],
      clues: [
        '线索①：小猴说：“我最爱吃香蕉，拿的就是香蕉！”',
        '线索②：小狗说：“我拿的不是苹果。”'
      ],
      question: '请问：【小狗 🐶】拿的是什么水果？',
      answer: '西瓜',
      explanation: '小猴拿香蕉，剩下苹果和西瓜；小狗不拿苹果，所以小狗拿西瓜！',
      hint: '用排除法：去掉香蕉和苹果，小狗只能拿哪个水果？'
    },
    {
      names: ['甲箱 📦', '乙箱 🎁', '丙箱 🧰'],
      items: ['金币', '宝石', '星星'],
      clues: [
        '线索①：丙箱里装着闪亮的星星。',
        '线索②：甲箱里装的不是金币。'
      ],
      question: '请问：【乙箱 🎁】里装着什么宝物？',
      answer: '金币',
      explanation: '丙箱是星星；甲箱不是金币所以是宝石；最后乙箱一定是金币！',
      hint: '排除丙箱的星星后，甲箱不装金币就只能装宝石，那么乙箱呢？'
    },
    {
      names: ['小明', '小红', '小亮'],
      items: ['跳绳', '踢球', '下棋'],
      clues: [
        '线索①：小红正在开心地下棋。',
        '线索②：小亮不会踢球。'
      ],
      question: '请问：【小明】正在玩什么？',
      answer: '踢球',
      explanation: '小红下棋；小亮不踢球所以跳绳；剩下的小明就在踢球！',
      hint: '把小红-下棋打 ✓，小亮-踢球打 ✗，看看谁踢球！'
    }
  ];

  NS.Games['logic-motion-lab'] = {
    generateQuestions(level, count = 5) {
      const list = [];
      if (level === 1) {
        // Alternate Symmetry Painter & Live Translation/Rotation
        const syms = NS.shuffle(SYM_PATTERNS);
        const mots = NS.shuffle(MOTION_SCENES);
        for (let i = 0; i < count; i++) {
          if (i % 2 === 0) {
            const p = syms[Math.floor(i / 2) % syms.length];
            list.push({
              kind: 'symmetry',
              pattern: p,
              answer: p.name,
              prompt: `轴对称小画家：点击右边白色格子，画出左边【${p.name}】的镜面对称图形！`,
              subhint: '沿着中间红色虚线对折后，左右两边要完全重合哦！',
              answerText: `对称${p.name}`,
              explanation: `太美了！沿着红色对称轴对折，左右两边完全重合，这就是轴对称图形！`,
              hint: '记住规律：左边离红线越近的蓝格子，右边离红线也要一样近！'
            });
          } else {
            const m = mots[Math.floor(i / 2) % mots.length];
            list.push({
              kind: 'motion',
              scene: m,
              answer: m.answer,
              prompt: `游乐园观察员：看动画里“${m.name}”，这是平移还是旋转？`,
              subhint: '直直移动不转弯是“平移”，绕着中心转圈圈是“旋转”！',
              answerText: m.answer,
              explanation: m.explain,
              hint: '仔细看它是沿直线移动，还是绕着一个点转动？'
            });
          }
        }
      } else if (level === 2) {
        NS.shuffle(COMBO_BANK).slice(0, count).forEach((c) => {
          list.push({
            kind: 'combo',
            ...c,
            subhint: '有序搭配，不重复、不遗漏！',
            answerText: `${c.answer} 种`,
            mistakeOptions: c.choices.map(String)
          });
        });
      } else {
        NS.shuffle(LOGIC_BANK).slice(0, count).forEach((p) => {
          list.push({
            kind: 'logic',
            ...p,
            prompt: `小小福尔摩斯：${p.question}`,
            subhint: '可以点击下面推理表格中的格子做记号（空白 → ✓ → ✗）帮助思考！',
            answerText: p.answer,
            mistakeOptions: p.items
          });
        });
      }
      return list;
    },

    renderQuestion(container, q, helpers) {
      if (q.kind === 'symmetry') {
        const leftSet = new Set(q.pattern.left.map(([r, c]) => `${r},${c}`));
        const expectedRight = new Set(q.pattern.left.map(([r, c]) => `${r},${5 - c}`));
        const userRight = new Set();

        function renderGrid() {
          let cells = '';
          for (let r = 0; r < 5; r++) {
            for (let c = 0; c < 6; c++) {
              const key = `${r},${c}`;
              if (c < 3) {
                const filled = leftSet.has(key);
                cells += `<div class="sym-cell left-fixed ${filled ? 'filled-left' : ''}"></div>`;
              } else {
                const filled = userRight.has(key);
                cells += `<button class="sym-cell ${filled ? 'filled-right' : ''}" data-key="${key}" aria-label="右边格子"></button>`;
              }
            }
          }
          container.innerHTML = `
            <div class="symmetry-grid">
              ${cells}
              <div class="sym-axis-line"></div>
            </div>
            <div style="display:flex;gap:12px;">
              <button id="btn-sym-clear" class="btn-3d btn-white btn-sm">🔄 清空重画</button>
              <button id="btn-sym-check" class="btn-3d btn-green">✅ 画好啦，对折检查！</button>
            </div>
          `;

          container.querySelectorAll('button.sym-cell').forEach((btn) => {
            btn.addEventListener('click', () => {
              if (helpers.isLocked()) return;
              NS.Audio.playTick();
              const k = btn.dataset.key;
              if (userRight.has(k)) userRight.delete(k);
              else userRight.add(k);
              renderGrid();
            });
          });
          container.querySelector('#btn-sym-clear').addEventListener('click', () => {
            NS.Audio.playClick();
            userRight.clear();
            renderGrid();
          });
          container.querySelector('#btn-sym-check').addEventListener('click', () => {
            if (helpers.isLocked()) return;
            const match = userRight.size === expectedRight.size &&
              Array.from(expectedRight).every((k) => userRight.has(k));
            if (match) {
              helpers.onCorrect(q.explanation);
            } else {
              helpers.onWrong(`差一点点重合哦！检查每一行：左边涂了第几格，右边要对称涂在红线另一侧相同距离的格子上！`);
            }
          });
        }

        renderGrid();
      } else if (q.kind === 'motion') {
        container.innerHTML = `
          <div class="motion-demo-stage">
            <div class="${q.scene.anim}" style="font-size:66px;line-height:1;">${q.scene.emoji}</div>
          </div>
          <div style="font-size:16px;font-weight:800;color:var(--ink-body);">${q.scene.name}</div>
          <div class="choice-grid" style="max-width:460px;">
            <button class="choice-card" data-val="平移">
              <span>➡️ 平移</span>
              <small style="font-size:13px;color:var(--ink-muted);">沿直线移动</small>
            </button>
            <button class="choice-card" data-val="旋转">
              <span>🔄 旋转</span>
              <small style="font-size:13px;color:var(--ink-muted);">绕中心转动</small>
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
      } else if (q.kind === 'combo') {
        container.innerHTML = `
          <div class="equation-banner" style="font-size:32px;">${q.visual}</div>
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
      } else {
        // Logic detective with interactive deduction grid!
        const marks = {}; // "r,c" -> '' | '✓' | '✗'

        function renderLogic() {
          container.innerHTML = `
            <div style="background:#f5f3ff;border:2px solid #c4b5fd;border-radius:20px;padding:12px 18px;max-width:620px;width:100%;">
              ${q.clues.map((c) => `<div style="font-size:16px;font-weight:800;margin:4px 0;color:#4c1d95;">🔎 ${c}</div>`).join('')}
            </div>

            <table class="logic-table">
              <thead>
                <tr>
                  <th>推理小草稿</th>
                  ${q.items.map((it) => `<th>${it}</th>`).join('')}
                </tr>
              </thead>
              <tbody>
                ${q.names.map((nm, r) => `
                  <tr>
                    <td style="background:#fffbeb;">${nm}</td>
                    ${q.items.map((_, c) => {
                      const val = marks[`${r},${c}`] || '';
                      const cls = val === '✓' ? 'mark-yes' : val === '✗' ? 'mark-no' : '';
                      return `<td><button class="logic-mark-btn ${cls}" data-rc="${r},${c}">${val || '·'}</button></td>`;
                    }).join('')}
                  </tr>
                `).join('')}
              </tbody>
            </table>

            <div class="choice-grid" style="max-width:520px;">
              ${q.items.map((it) => `
                <button class="choice-card" data-val="${it}">${it}</button>
              `).join('')}
            </div>
          `;

          container.querySelectorAll('.logic-mark-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
              NS.Audio.playTick();
              const k = btn.dataset.rc;
              const cur = marks[k] || '';
              marks[k] = cur === '' ? '✓' : cur === '✓' ? '✗' : '';
              renderLogic();
            });
          });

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

        renderLogic();
      }
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
