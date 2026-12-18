(function (root) {
  const NS = (root.MathIsland = root.MathIsland || {});
  NS.Games = NS.Games || {};

  function evalPair(a, op, b) {
    if (op === '+') return a + b;
    if (op === '-') return a - b;
    if (op === '×') return a * b;
    if (op === '÷') return a / b;
    return 0;
  }

  function makeChoices(ans) {
    const set = new Set([ans]);
    const offsets = [-6, -4, -2, -1, 1, 2, 4, 6, 10];
    for (const o of NS.shuffle(offsets)) {
      if (set.size >= 4) break;
      if (ans + o >= 0) set.add(ans + o);
    }
    while (set.size < 4) set.add(NS.randInt(1, ans + 15));
    return NS.shuffle(Array.from(set));
  }

  NS.Games['mixed-ops-bridge'] = {
    generateQuestions(level, count = 5) {
      const list = [];
      for (let i = 0; i < count; i++) {
        if (level === 1) {
          // Same-level left-to-right: a - b + c or a + b - c
          const a = NS.randInt(25, 55);
          const b = NS.randInt(8, 20);
          const c = NS.randInt(5, 18);
          const op1 = i % 2 === 0 ? '-' : '+';
          const op2 = op1 === '-' ? '+' : '-';
          const step1 = evalPair(a, op1, b);
          const finalAns = evalPair(step1, op2, c);
          list.push({
            a, op1, b, op2, c,
            hasParens: false,
            firstSide: 'left',
            step1Expr: `${a} ${op1} ${b}`,
            wrongExpr: `${b} ${op2} ${c}`,
            step1Val: step1,
            step2Expr: `${step1} ${op2} ${c}`,
            answer: finalAns,
            choices: makeChoices(finalAns),
            ruleMsg: '只有加减（同级运算），要按照从左往右的顺序算！',
            prompt: `点亮彩虹桥：${a} ${op1} ${b} ${op2} ${c}，先算哪一步？`,
            subhint: '第一步先点出最优先计算的部分，第二步再算出最终得数！',
            answerText: `${finalAns}`,
            explanation: `同级从左往右算：先算 ${a} ${op1} ${b} = ${step1}，再算 ${step1} ${op2} ${c} = ${finalAns}！`,
            hint: '只有加和减属于同级运算，必须从左往右算，先算左边！'
          });
        } else if (level === 2) {
          // Mixed priority: put × or ÷ on the RIGHT side to teach the rule properly!
          if (i % 2 === 0) {
            const b = NS.randInt(3, 8);
            const c = NS.randInt(2, 7);
            const prod = b * c;
            const isAdd = i % 4 === 0;
            const a = isAdd ? NS.randInt(10, 35) : NS.randInt(prod + 5, prod + 30);
            const op1 = isAdd ? '+' : '-';
            const finalAns = evalPair(a, op1, prod);
            list.push({
              a, op1, b, op2: '×', c,
              hasParens: false,
              firstSide: 'right',
              step1Expr: `${b} × ${c}`,
              wrongExpr: `${a} ${op1} ${b}`,
              step1Val: prod,
              step2Expr: `${a} ${op1} ${prod}`,
              answer: finalAns,
              choices: makeChoices(finalAns),
              ruleMsg: '乘除和加减在一起，必须先算乘除，后算加减！',
              prompt: `先乘除后加减：${a} ${op1} ${b} × ${c}，应该先算哪一步？`,
              subhint: '小心陷阱！乘法在右边也要先算它哦！',
              answerText: `${finalAns}`,
              explanation: `先算乘法 ${b} × ${c} = ${prod}，再算 ${a} ${op1} ${prod} = ${finalAns}！`,
              hint: '先算乘除、后算加减！应该先点右边的乘法部分！'
            });
          } else {
            const c = NS.randInt(2, 7);
            const qVal = NS.randInt(3, 8);
            const b = c * qVal;
            const a = NS.randInt(12, 35);
            const finalAns = a + qVal;
            list.push({
              a, op1: '+', b, op2: '÷', c,
              hasParens: false,
              firstSide: 'right',
              step1Expr: `${b} ÷ ${c}`,
              wrongExpr: `${a} + ${b}`,
              step1Val: qVal,
              step2Expr: `${a} + ${qVal}`,
              answer: finalAns,
              choices: makeChoices(finalAns),
              ruleMsg: '乘除和加减在一起，必须先算乘除，后算加减！',
              prompt: `先乘除后加减：${a} + ${b} ÷ ${c}，应该先算哪一步？`,
              subhint: '找到除法，先把它算出来！',
              answerText: `${finalAns}`,
              explanation: `先算除法 ${b} ÷ ${c} = ${qVal}，再算 ${a} + ${qVal} = ${finalAns}！`,
              hint: '记住：除法优先于加法，先算右边的除法！'
            });
          }
        } else {
          // Level 3: Parentheses priority!
          if (i % 2 === 0) {
            const c = NS.randInt(3, 7);
            const qVal = NS.randInt(3, 8);
            const inside = c * qVal;
            const b = NS.randInt(6, 18);
            const a = inside + b;
            list.push({
              a, op1: '-', b, op2: '÷', c,
              hasParens: true,
              parensSide: 'left',
              firstSide: 'left',
              step1Expr: `(${a} - ${b})`,
              wrongExpr: `${b} ÷ ${c}`,
              step1Val: inside,
              step2Expr: `${inside} ÷ ${c}`,
              answer: qVal,
              choices: makeChoices(qVal),
              ruleMsg: '有小括号的算式，必须最先算小括号里面的！',
              prompt: `小括号特权：(${a} - ${b}) ÷ ${c}，第一步先算哪里？`,
              subhint: '小括号就像保护罩，里面的减法要先算！',
              answerText: `${qVal}`,
              explanation: `先算括号里 ${a} - ${b} = ${inside}，再算 ${inside} ÷ ${c} = ${qVal}！`,
              hint: '有小括号先算括号里面的！'
            });
          } else {
            const a = NS.randInt(3, 8);
            const b = NS.randInt(2, 5);
            const c = NS.randInt(2, 5);
            const inside = b + c;
            const finalAns = a * inside;
            list.push({
              a, op1: '×', b, op2: '+', c,
              hasParens: true,
              parensSide: 'right',
              firstSide: 'right',
              step1Expr: `(${b} + ${c})`,
              wrongExpr: `${a} × ${b}`,
              step1Val: inside,
              step2Expr: `${a} × ${inside}`,
              answer: finalAns,
              choices: makeChoices(finalAns),
              ruleMsg: '有小括号的算式，必须最先算小括号里面的！',
              prompt: `小括号特权：${a} × (${b} + ${c})，第一步先算哪里？`,
              subhint: '小括号在右边，也要先算括号里面！',
              answerText: `${finalAns}`,
              explanation: `先算括号里 ${b} + ${c} = ${inside}，再算 ${a} × ${inside} = ${finalAns}！`,
              hint: '小括号拥有最高特权，先点小括号里面的加法！'
            });
          }
        }
      }
      return list;
    },

    renderQuestion(container, q, helpers) {
      let stage = 1; // 1 = pick which step goes first, 2 = pick final answer

      function renderBridge() {
        const leftText = q.hasParens && q.parensSide === 'left' ? `(${q.a} ${q.op1} ${q.b})` : `${q.a} ${q.op1} ${q.b}`;
        const rightText = q.hasParens && q.parensSide === 'right' ? `(${q.b} ${q.op2} ${q.c})` : `${q.b} ${q.op2} ${q.c}`;

        if (stage === 1) {
          const fullExpr = q.hasParens
            ? (q.parensSide === 'left' ? `(${q.a} ${q.op1} ${q.b}) ${q.op2} ${q.c}` : `${q.a} ${q.op1} (${q.b} ${q.op2} ${q.c})`)
            : `${q.a} ${q.op1} ${q.b} ${q.op2} ${q.c}`;

          container.innerHTML = `
            <div class="equation-banner" style="font-size:42px;">${fullExpr}</div>
            <div style="font-size:17px;font-weight:900;color:var(--purple-dark);">
              ⚡ 第 1 步：请点击最先要计算的那一部分！
            </div>
            <div style="display:flex;gap:18px;flex-wrap:wrap;justify-content:center;">
              <button class="ops-group-btn" data-side="left">先算 ${leftText}</button>
              <button class="ops-group-btn" data-side="right">先算 ${rightText}</button>
            </div>
          `;

          container.querySelectorAll('.ops-group-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
              if (helpers.isLocked()) return;
              if (btn.dataset.side === q.firstSide) {
                NS.Audio.playPop();
                stage = 2;
                renderBridge();
              } else {
                helpers.onWrong(q.ruleMsg);
              }
            });
          });
        } else {
          container.innerHTML = `
            <div style="font-size:16px;font-weight:900;color:var(--green-dark);background:#dcfce7;padding:8px 18px;border-radius:999px;">
              ✅ 选对顺序啦！先算出 ${q.step1Expr} = ${q.step1Val}
            </div>
            <div class="ops-expression-row">
              <span class="ops-token" style="background:#fef3c7;border-color:#f59e0b;">${q.step2Expr}</span>
              <span style="font-size:34px;font-weight:900;">=</span>
              <span class="blank-slot active">?</span>
            </div>
            <div style="font-size:16px;font-weight:800;color:var(--ink-body);">🌈 第 2 步：算出最终结果，点亮彩虹桥！</div>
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
                helpers.onWrong(`第一步已经变成 ${q.step2Expr} 啦，再仔细算算等于几？`);
              }
            });
          });
        }
      }

      renderBridge();
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
