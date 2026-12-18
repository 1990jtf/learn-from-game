(function (root) {
  const NS = (root.MathIsland = root.MathIsland || {});
  NS.Views = NS.Views || {};

  const GREETINGS = [
    '欢迎来到数学奇幻岛！今天想探索哪一座知识岛呢？',
    '摸摸我的小耳朵！每天闯一关，二年级数学轻松拿满分！',
    '悄悄告诉你：通关能赚闪亮宝石，去树屋换魔法帽和小恐龙哦！'
  ];

  NS.Views.renderWorldMap = function (main) {
    const st = NS.AppState.get();
    const sem = st.activeSemester || 1;
    const islands = NS.CURRICULUM.filter((c) => c.semester === sem);
    const totalStars = NS.AppState.getTotalStars();
    const maxStars = NS.AppState.getMaxPossibleStars();
    const dailyDone = NS.AppState.isDailyDoneToday();

    main.innerHTML = `
      <!-- Hero Banner -->
      <section class="hero-banner anim-pop">
        <div id="hero-mascot" class="hero-mascot-wrap anim-float" title="点一点和小栗子打招呼">
          ${NS.Mascot.renderSvg('happy', 106)}
        </div>

        <div class="hero-speech">
          <h1>你好呀，小小数学探险家！✨</h1>
          <p id="hero-greeting-text">${GREETINGS[0]}</p>
        </div>

        <div class="hero-actions">
          <button id="btn-daily-challenge" class="btn-3d btn-amber">
            ${dailyDone ? '🌈 再玩每日大闯关' : '🌈 每日奇幻大闯关 (+18💎)'}
          </button>
          <div class="hero-progress-pill">
            <span>🏆 总探索进度：<strong>${totalStars} / ${maxStars} ⭐</strong></span>
          </div>
        </div>
      </section>

      <!-- Semester Tabs -->
      <div class="semester-bar">
        <div class="semester-tabs" role="tablist">
          <button id="tab-sem-1" class="sem-tab ${sem === 1 ? 'active' : ''}" role="tab" aria-selected="${sem === 1}">
            ☀️ 上册 · 阳光海岛（6 关）
          </button>
          <button id="tab-sem-2" class="sem-tab ${sem === 2 ? 'active-s2' : ''}" role="tab" aria-selected="${sem === 2}">
            🌙 下册 · 星辰大陆（6 关）
          </button>
        </div>
        <div class="curriculum-note">📘 同步人教版二年级上下册（含 2025/2026 新课标核心单元）</div>
      </div>

      <!-- Island Cards Grid -->
      <section class="island-grid">
        ${islands.map((isl, idx) => {
          const prog = NS.AppState.getIslandProgress(isl.id);
          const stars = NS.AppState.getIslandStars(isl.id);
          return `
            <article class="island-card anim-pop" data-island="${isl.id}"
              style="--card-accent:${isl.accent};--card-accent-dark:${isl.accentDark};--card-soft:${isl.softBg};animation-delay:${idx * 0.04}s;">
              <div class="island-top">
                <div class="island-badge-icon">${isl.icon}</div>
                <div class="island-meta">
                  <span class="island-unit-tag">${isl.unitTag}</span>
                  <h2 class="island-title">${isl.title}</h2>
                  <p class="island-subtitle">${isl.subtitle}</p>
                </div>
              </div>

              <div class="island-stars-row">
                <div class="level-pips">
                  ${[1, 2, 3].map((lv) => {
                    const earned = prog.levels[lv] || 0;
                    const names = { 1: '启蒙', 2: '进阶', 3: '王者' };
                    return `<span class="level-pip ${earned > 0 ? 'earned' : ''}">${names[lv]} ${earned > 0 ? '⭐' + earned : ''}</span>`;
                  }).join('')}
                </div>
                <strong class="num-font" style="font-size:14px;color:var(--amber-dark);">⭐ ${stars}/9</strong>
              </div>

              <div class="island-card-footer">
                <button class="btn-lesson-mini" data-lesson="${isl.id}">📖 秘籍</button>
                <button class="btn-3d" data-play="${isl.id}" style="background:${isl.accent};box-shadow:0 4px 0 ${isl.accentDark};">
                  🎮 开始闯关
                </button>
              </div>
            </article>
          `;
        }).join('')}
      </section>
    `;

    // Mascot tap delight
    let greetIdx = 0;
    main.querySelector('#hero-mascot').addEventListener('click', (e) => {
      NS.Audio.playPop();
      greetIdx = (greetIdx + 1) % GREETINGS.length;
      main.querySelector('#hero-greeting-text').textContent = GREETINGS[greetIdx];
      e.currentTarget.innerHTML = NS.Mascot.renderSvg('excited', 106);
      setTimeout(() => {
        if (document.body.contains(e.currentTarget)) {
          e.currentTarget.innerHTML = NS.Mascot.renderSvg('happy', 106);
        }
      }, 900);
    });

    main.querySelector('#btn-daily-challenge').addEventListener('click', () => {
      NS.Audio.playClick();
      NS.GameEngine.startDailyChallenge();
    });

    main.querySelector('#tab-sem-1').addEventListener('click', () => {
      NS.Audio.playClick();
      NS.AppState.setActiveSemester(1);
      NS.Views.renderWorldMap(main);
    });

    main.querySelector('#tab-sem-2').addEventListener('click', () => {
      NS.Audio.playClick();
      NS.AppState.setActiveSemester(2);
      NS.Views.renderWorldMap(main);
    });

    // Island card interactions
    main.querySelectorAll('[data-lesson]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        NS.Audio.playClick();
        const isl = NS.getIslandById(btn.dataset.lesson);
        if (isl) NS.App.openLessonModal(isl);
      });
    });

    main.querySelectorAll('[data-play]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        NS.Audio.playClick();
        const isl = NS.getIslandById(btn.dataset.play);
        if (isl) NS.App.openLevelModal(isl);
      });
    });

    main.querySelectorAll('.island-card').forEach((card) => {
      card.addEventListener('click', () => {
        NS.Audio.playClick();
        const isl = NS.getIslandById(card.dataset.island);
        if (isl) NS.App.openLevelModal(isl);
      });
    });
  };
})(typeof window !== 'undefined' ? window : globalThis);
