(function (root) {
  const NS = (root.MathIsland = root.MathIsland || {});
  NS.Games = NS.Games || {};

  const SCENES = [
    { animal: '🐰', animalName: '小兔', food: '🥕', foodName: '胡萝卜' },
    { animal: '🐻', animalName: '小熊', food: '🍯', foodName: '蜂蜜罐' },
    { animal: '🐿️', animalName: '小松鼠', food: '🌰', foodName: '松果' },
    { animal: '🐼', animalName: '小熊猫', food: '🎋', foodName: '竹笋' },
    { animal: '🐱', animalName: '小猫', food: '🐟', foodName: '小鱼干' }
  ];

  function makeChoices(ans, minV = 1, maxV = 9) {
    const set = new Set([ans]);
    while (set.size < 4) {
      const c = NS.randInt(minV, maxV);
      set.add(c);
    }
    return NS.shuffle(Array.from(set));
  }

  NS.Games['division-picnic'] = {
    generateQuestions(level, count = 5) {
      const list = [];
      const seen = new Set();

      for (let i = 0; i < count; i++) {
        const scene = SCENES[i % SCENES.length];
        if (level === 1) {
          let groups, each;
          do {
            groups = NS.randInt(2, 4);
            each = NS.randInt(2, 5);
          } while (seen.has(`${groups}x${each}`) && seen.size < 12);
          seen.add(`${groups}x${each}`);
          const total = groups * each;
          list.push({
            kind: 'hands-on-share',
            scene,
            total,
            groups,
            answer: each,
            choices: makeChoices(each, 1, 7),
            prompt: `把 ${total} 个${scene.foodName}平均分给 ${groups} 只${scene.animalName}，每只分几个？`,
            subhint: '点下面的“每人发 1 个”按钮或直接点篮子，让每只小动物分得同样多！',
            answerText: `${each} 个`,
            explanation: `平均分后每只分到 ${each} 个：${total} ÷ ${groups} = ${each}！`,
            hint: '先点“每人发 1 个”分完所有食物，再数一数每个篮子里有几个！'
          });
        } else {
          let divisor, quotient;
          const minD = level === 2 ? 2 : 6;
          const maxD = level === 2 ? 6 : 9;
          const minQ = level === 2 ? 2 : 3;
          const maxQ = level === 2 ? 6 : 9;
          do {
            divisor = NS.randInt(minD, maxD);
            quotient = NS.randInt(minQ, maxQ);
          } while (seen.has(`${divisor}x${quotient}`) && seen.size < 20);
          seen.add(`${divisor}x${quotient}`);
          const dividend = divisor * quotient;
          const rhyme = NS.Games['multiply-bubble']
            ? NS.Games['multiply-bubble'].rhymeText(divisor, quotient)
            : '';

          list.push({
            kind: 'rhyme-div',
            scene,
            dividend,
            divisor,
            answer: quotient,
            rhyme,
            choices: makeChoices(quotient, 1, 9),
            prompt: `${dividend} 个${scene.foodName}平均装进 ${divisor} 个篮子，每篮装几个？`,
            speakText: `${dividend} 除以 ${divisor} 等于几？`,
            subhint: `倒想乘法口诀：（ ? ）× ${divisor} = ${dividend}`,
            answerText: `${quotient}`,
            explanation: `想口诀“${rhyme}”，所以 ${dividend} ÷ ${divisor} = ${quotient}！`,
            hint: `试试用乘法口诀：几乘以 ${divisor} 等于 ${dividend} 呢？`
          });
        }
      }
      return list;
    },

    renderQuestion(container, q, helpers) {
      if (q.kind === 'hands-on-share') {
        let remaining = q.total;
        const baskets = Array.from({ length: q.groups }, () => 0);

        function renderInteractive() {
          const allDistributed = remaining === 0;
          const isFair = allDistributed && baskets.every((b) => b === q.answer);

          container.innerHTML = `
            <div class="items-pool">
              ${remaining > 0
                ? Array.from({ length: remaining }, () => `<span class="food-token">${q.scene.food}</span>`).join('')
                : `<span style="font-size:18px;font-weight:900;color:var(--green-dark);">🎉 食物全部分完啦！看看每只${q.scene.animalName}是不是分得同样多？</span>`
              }
            </div>

            <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;">
              <button id="btn-deal-round" class="btn-3d btn-amber btn-sm" ${remaining < q.groups ? 'disabled' : ''}>
                ✨ 每人发 1 个
              </button>
              <button id="btn-reset-share" class="btn-lesson-mini">🔄 重新分</button>
            </div>

            <div class="baskets-row">
              ${baskets.map((cnt, idx) => `
                <div class="picnic-basket" data-idx="${idx}" title="点击给这只小动物发 1 个">
                  <div class="basket-animal">${q.scene.animal}</div>
                  <div class="basket-items">
                    ${Array.from({ length: cnt }, () => `<span style="font-size:22px;">${q.scene.food}</span>`).join('')}
                  </div>
                  <span class="basket-count">${cnt} 个</span>
                </div>
              `).join('')}
            </div>

            <div class="equation-banner" style="font-size:32px;">
              ${q.total} ÷ ${q.groups} = <span class="blank-slot ${isFair ? 'active' : ''}">?</span>
            </div>

            <div class="choice-grid">
              ${q.choices.map((c) => `
                <button class="choice-card" data-val="${c}">${c} 个</button>
              `).join('')}
            </div>
          `;

          container.querySelector('#btn-deal-round').addEventListener('click', () => {
            if (remaining >= q.groups) {
              NS.Audio.playPop();
              remaining -= q.groups;
              for (let i = 0; i < q.groups; i++) baskets[i] += 1;
              renderInteractive();
            }
          });

          container.querySelector('#btn-reset-share').addEventListener('click', () => {
            NS.Audio.playClick();
            remaining = q.total;
            baskets.fill(0);
            renderInteractive();
          });

          container.querySelectorAll('.picnic-basket').forEach((el) => {
            el.addEventListener('click', () => {
              if (remaining <= 0) return;
              NS.Audio.playTick();
              const idx = Number(el.dataset.idx);
              baskets[idx] += 1;
              remaining -= 1;
              renderInteractive();
            });
          });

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

        renderInteractive();
      } else {
        container.innerHTML = `
          <div style="display:flex;align-items:center;gap:14px;font-size:44px;">
            <span>${q.scene.food}</span>
            <span>➡️</span>
            <span>${q.scene.animal.repeat(Math.min(4, q.divisor))}${q.divisor > 4 ? ` ×${q.divisor}` : ''}</span>
          </div>
          <div class="equation-banner" style="font-size:46px;">
            ${q.dividend} ÷ ${q.divisor} = <span class="blank-slot active">?</span>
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
