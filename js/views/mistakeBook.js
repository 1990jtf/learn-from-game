(function (root) {
  const NS = (root.MathIsland = root.MathIsland || {});
  NS.Views = NS.Views || {};

  NS.Views.renderMistakeBook = function (main) {
    const st = NS.AppState.get();
    const mistakes = st.mistakes;

    main.innerHTML = `
      <section class="game-shell">
        <div class="game-topbar">
          <button id="btn-mb-back" class="btn-3d btn-white btn-sm">← 返回冒险地图</button>
          <div class="game-title-chip" style="background:#fef3c7;color:#b45309;">🛡️ 错题消灭战</div>
          <span style="font-size:14px;font-weight:800;color:var(--ink-muted);">待消灭错题：${mistakes.length} 题</span>
        </div>

        ${mistakes.length === 0 ? `
          <div class="victory-panel">
            <div class="anim-float" style="display:inline-block;">${NS.Mascot.renderSvg('cheering', 110)}</div>
            <h2 style="margin:10px 0 6px;">🌟 太棒啦！错题本干干净净！</h2>
            <p style="color:var(--ink-muted);font-weight:700;">你在闯关中答错的题目会自动收集到这里，复习消灭还能赚额外宝石哦！</p>
            <button id="btn-mb-go" class="btn-3d btn-green" style="margin-top:14px;">🗺️ 去冒险岛闯关</button>
          </div>
        ` : `
          <div style="display:flex;flex-direction:column;gap:14px;">
            ${mistakes.map((m) => {
              const isl = NS.getIslandById(m.islandId);
              return `
                <div style="background:#fffbeb;border:3px solid #fde68a;border-radius:20px;padding:16px 18px;">
                  <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
                    <span class="island-unit-tag" style="background:#fef3c7;color:#b45309;">
                      ${isl ? `${isl.icon} ${isl.title}` : '数学冒险'}
                    </span>
                    <button class="btn-lesson-mini" data-practice="${m.islandId}">🎮 再练这一岛</button>
                  </div>
                  <div style="font-size:18px;font-weight:900;color:var(--ink-dark);margin-bottom:8px;">${m.prompt}</div>
                  <div style="background:#ffffff;border-radius:14px;padding:10px 14px;font-size:15px;font-weight:700;color:var(--ink-body);margin-bottom:10px;">
                    <div>✅ 正确答案：<strong style="color:var(--green-dark);">${m.answerText || '见解析'}</strong></div>
                    ${m.explanation ? `<div style="margin-top:4px;">📘 魔法解析：${m.explanation}</div>` : ''}
                  </div>
                  <button class="btn-3d btn-green btn-sm" data-resolve="${m.id}">⚔️ 我彻底懂啦！消灭它 (+3💎)</button>
                </div>
              `;
            }).join('')}
          </div>
        `}
      </section>
    `;

    main.querySelector('#btn-mb-back').addEventListener('click', () => {
      NS.Audio.playClick();
      NS.App.showWorldMap();
    });
    const goBtn = main.querySelector('#btn-mb-go');
    if (goBtn) {
      goBtn.addEventListener('click', () => {
        NS.Audio.playClick();
        NS.App.showWorldMap();
      });
    }
    main.querySelectorAll('[data-practice]').forEach((btn) => {
      btn.addEventListener('click', () => {
        NS.Audio.playClick();
        const isl = NS.getIslandById(btn.dataset.practice);
        if (isl) NS.App.openLevelModal(isl);
      });
    });
    main.querySelectorAll('[data-resolve]').forEach((btn) => {
      btn.addEventListener('click', () => {
        NS.Audio.playCorrect(2);
        NS.AppState.resolveMistake(btn.dataset.resolve, 3);
        NS.Mascot.showToast('⚔️ 成功消灭 1 道错题，获得 +3 魔法宝石！');
        NS.Views.renderMistakeBook(main);
      });
    });
  };
})(typeof window !== 'undefined' ? window : globalThis);
