(function (root) {
  const NS = (root.MathIsland = root.MathIsland || {});

  NS.App = {
    init() {
      this.bindHud();
      this.syncHud();
      NS.AppState.subscribe(() => this.syncHud());
      this.showWorldMap();
    },

    bindHud() {
      document.getElementById('btn-home').addEventListener('click', () => {
        NS.Audio.playClick();
        NS.Audio.stopSpeak();
        this.showWorldMap();
      });

      document.getElementById('btn-chart').addEventListener('click', () => {
        NS.Audio.playClick();
        NS.Views.openMultiplyChart();
      });

      document.getElementById('btn-treehouse').addEventListener('click', () => {
        NS.Audio.playClick();
        NS.Audio.stopSpeak();
        this.showTreehouse();
      });

      document.getElementById('btn-mistakes').addEventListener('click', () => {
        NS.Audio.playClick();
        NS.Audio.stopSpeak();
        this.showMistakeBook();
      });

      document.getElementById('btn-sound').addEventListener('click', () => {
        const on = NS.AppState.toggleSound();
        if (on) NS.Audio.playPop();
        NS.Mascot.showToast(on ? '🔊 游戏音效已开启' : '🔇 游戏音效已静音');
      });

      document.getElementById('btn-voice').addEventListener('click', () => {
        const on = NS.AppState.toggleVoice();
        NS.Audio.playClick();
        if (!on) NS.Audio.stopSpeak();
        NS.Mascot.showToast(on ? '🗣️ 自动语音读题已开启' : '🗣️ 自动语音读题已关闭');
      });

      document.getElementById('btn-parent').addEventListener('click', () => {
        NS.Audio.playClick();
        NS.Views.openParentReport();
      });

      // Modal backdrop click closes modal
      const modalRoot = document.getElementById('modal-root');
      modalRoot.querySelector('.modal-backdrop').addEventListener('click', () => {
        NS.Audio.playClick();
        this.closeModal();
      });
    },

    syncHud() {
      const st = NS.AppState.get();
      const starsEl = document.getElementById('hud-stars');
      const gemsEl = document.getElementById('hud-gems');
      const streakEl = document.getElementById('hud-streak');
      const miniMascot = document.getElementById('hud-mascot-mini');
      const soundBtn = document.getElementById('btn-sound');
      const voiceBtn = document.getElementById('btn-voice');
      const mistakeDot = document.getElementById('mistake-badge-count');

      if (starsEl) starsEl.textContent = NS.AppState.getTotalStars();
      if (gemsEl) gemsEl.textContent = st.gems;
      if (streakEl) streakEl.textContent = st.streak;
      if (miniMascot) miniMascot.innerHTML = NS.Mascot.renderSvg('happy', 44);
      if (soundBtn) {
        soundBtn.textContent = st.soundOn ? '🔊' : '🔇';
        soundBtn.classList.toggle('is-off', !st.soundOn);
      }
      if (voiceBtn) {
        voiceBtn.classList.toggle('is-off', !st.voiceOn);
      }
      if (mistakeDot) {
        const cnt = st.mistakes.length;
        mistakeDot.textContent = cnt;
        mistakeDot.classList.toggle('hidden', cnt === 0);
      }
    },

    showWorldMap() {
      const main = document.getElementById('main-view');
      NS.Views.renderWorldMap(main);
    },

    showTreehouse() {
      const main = document.getElementById('main-view');
      NS.Views.renderTreehouse(main);
    },

    showMistakeBook() {
      const main = document.getElementById('main-view');
      NS.Views.renderMistakeBook(main);
    },

    openModal(innerHtml, onMount) {
      const rootEl = document.getElementById('modal-root');
      const card = document.getElementById('modal-card');
      card.innerHTML = innerHtml;
      rootEl.classList.remove('hidden');

      card.querySelectorAll('[data-close-modal]').forEach((btn) => {
        btn.addEventListener('click', () => {
          NS.Audio.playClick();
          this.closeModal();
        });
      });

      if (typeof onMount === 'function') onMount(card);
    },

    closeModal() {
      const rootEl = document.getElementById('modal-root');
      rootEl.classList.add('hidden');
      NS.Audio.stopSpeak();
    },

    openLessonModal(island) {
      this.openModal(`
        <div class="modal-header">
          <h2>${island.icon} ${island.title} · 知识点魔法卡</h2>
          <button class="modal-close" data-close-modal>×</button>
        </div>
        <div class="lesson-box">
          <div style="font-size:13px;font-weight:800;color:var(--ink-muted);">${island.unitTag || ''}</div>
          <div class="lesson-rhyme">✨ ${island.lesson.rhyme}</div>
          <ul class="lesson-points">
            ${island.lesson.points.map((p) => `<li>${p}</li>`).join('')}
          </ul>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:10px;">
          <button id="btn-read-lesson" class="btn-3d btn-white btn-sm">🔊 朗读口诀</button>
          <button class="btn-3d btn-green btn-sm" data-close-modal>我记住啦！</button>
        </div>
      `, (modalEl) => {
        modalEl.querySelector('#btn-read-lesson').addEventListener('click', () => {
          NS.Audio.speak(island.lesson.rhyme, true);
        });
      });
    },

    openLevelModal(island) {
      const prog = NS.AppState.getIslandProgress(island.id);
      const icons = { 1: '🌱', 2: '🌟', 3: '👑' };
      this.openModal(`
        <div class="modal-header">
          <h2>${island.icon} ${island.title} · 选择难度星级</h2>
          <button class="modal-close" data-close-modal>×</button>
        </div>
        <div class="lesson-box" style="margin-bottom:10px;">
          <div class="lesson-rhyme" style="margin:0;font-size:15px;">💡 ${island.lesson.rhyme}</div>
        </div>
        <div class="level-picker-grid">
          ${island.levels.map((lv) => {
            const stars = prog.levels[lv.level] || 0;
            return `
              <button class="level-choice-card" data-start-lv="${lv.level}">
                <div style="font-size:36px;">${icons[lv.level]}</div>
                <h3>${lv.name}</h3>
                <p>${lv.desc}</p>
                <div style="font-size:20px;margin-bottom:10px;">
                  ${[1, 2, 3].map((s) => `<span style="opacity:${s <= stars ? 1 : 0.2};">⭐</span>`).join('')}
                </div>
                <span class="btn-3d btn-sm" style="background:${island.accent};box-shadow:0 3px 0 ${island.accentDark};">出发闯关</span>
              </button>
            `;
          }).join('')}
        </div>
      `, (modalEl) => {
        modalEl.querySelectorAll('[data-start-lv]').forEach((btn) => {
          btn.addEventListener('click', () => {
            NS.Audio.playPop();
            const lv = Number(btn.dataset.startLv);
            this.closeModal();
            NS.GameEngine.startIslandLevel(island.id, lv);
          });
        });
      });
    }
  };

  if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', () => {
      NS.App.init();
    });
  }
})(typeof window !== 'undefined' ? window : globalThis);
