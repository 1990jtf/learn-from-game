(function (root) {
  const NS = (root.MathIsland = root.MathIsland || {});
  NS.Games = NS.Games || {};

  // Helper to shuffle arrays cleanly
  NS.shuffle = function (arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  NS.randInt = function (min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  };

  NS.pickOne = function (arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  };

  const PRAISES = [
    '太棒啦！你真是数学小天才！',
    '答对啦！小栗子为你鼓掌！',
    '哇塞，算得又快又准！',
    '厉害极了！继续冲呀！',
    '完美通关这一题！给你点赞！'
  ];

  NS.GameEngine = {
    activeRun: null,

    startIslandLevel(islandId, level) {
      const island = NS.getIslandById(islandId);
      const gameModule = NS.Games[islandId];
      if (!island || !gameModule) {
        NS.Mascot.showToast('这个关卡正在建造中~');
        return;
      }

      const questions = gameModule.generateQuestions(level, 5);
      this.activeRun = {
        mode: 'island',
        island,
        islandId,
        level,
        questions,
        index: 0,
        firstTryCorrectCount: 0,
        currentTriedWrong: false,
        locked: false,
        combo: 0
      };

      this.renderCurrentQuestion();
    },

    startDailyChallenge() {
      // Pick 6 distinct islands (3 from S1, 3 from S2)
      const s1 = NS.shuffle(NS.CURRICULUM.filter((c) => c.semester === 1)).slice(0, 3);
      const s2 = NS.shuffle(NS.CURRICULUM.filter((c) => c.semester === 2)).slice(0, 3);
      const selected = NS.shuffle(s1.concat(s2));
      const questions = [];

      selected.forEach((isl) => {
        const mod = NS.Games[isl.id];
        if (mod) {
          const q = mod.generateQuestions(NS.randInt(1, 2), 1)[0];
          q._overrideIslandId = isl.id;
          q._overrideIslandTitle = isl.title;
          q._overrideIslandIcon = isl.icon;
          questions.push(q);
        }
      });

      this.activeRun = {
        mode: 'daily',
        island: {
          id: 'daily',
          title: '每日奇幻大闯关',
          icon: '🌈',
          lesson: {
            rhyme: '口诀：每天挑战 6 座岛，二年级数学全掌握！',
            points: ['每题来自不同的数学岛屿，答完即可获得双倍魔法宝石！']
          }
        },
        islandId: 'daily',
        level: 2,
        questions,
        index: 0,
        firstTryCorrectCount: 0,
        currentTriedWrong: false,
        locked: false,
        combo: 0
      };

      this.renderCurrentQuestion();
    },

    renderCurrentQuestion() {
      const run = this.activeRun;
      if (!run) return;
      const main = document.getElementById('main-view');
      if (!main) return;

      const q = run.questions[run.index];
      const total = run.questions.length;
      const pct = Math.round((run.index / total) * 100);
      const qIslandId = q._overrideIslandId || run.islandId;
      const qModule = NS.Games[qIslandId];
      const levelNames = { 1: '启蒙星', 2: '进阶星', 3: '王者星' };
      const titleText = run.mode === 'daily'
        ? `${q._overrideIslandIcon} 每日大闯关 · ${q._overrideIslandTitle}`
        : `${run.island.icon} ${run.island.title} · ${levelNames[run.level] || ''}`;

      run.currentTriedWrong = false;
      run.locked = false;

      main.innerHTML = `
        <section class="game-shell">
          <div class="game-topbar">
            <button id="btn-game-exit" class="btn-3d btn-white btn-sm">← 返回地图</button>
            <div class="game-title-chip">${titleText}</div>
            <div class="game-progress-wrap">
              <div class="progress-track">
                <div class="progress-fill" style="width:${pct}%"></div>
              </div>
              <span class="progress-label">第 ${run.index + 1} / ${total} 题</span>
            </div>
          </div>

          <div class="mascot-coach-bar">
            <div id="coach-avatar" class="coach-avatar">${NS.Mascot.renderSvg('happy', 66)}</div>
            <div class="coach-text">
              <div id="coach-prompt" class="coach-prompt">${q.prompt}</div>
              ${q.subhint ? `<div class="coach-subhint">${q.subhint}</div>` : ''}
            </div>
            <div class="coach-tools">
              <button id="btn-read-q" class="hud-circle-btn" title="大声读题">🔊</button>
              <button id="btn-show-tip" class="btn-lesson-mini" title="看知识点秘籍">💡 秘籍</button>
            </div>
          </div>

          <div id="game-arena" class="game-arena"></div>
          <div id="feedback-slot" style="display:flex;justify-content:center;margin-top:10px;"></div>
        </section>
      `;

      document.getElementById('btn-game-exit').addEventListener('click', () => {
        NS.Audio.playClick();
        NS.Audio.stopSpeak();
        this.activeRun = null;
        NS.App.showWorldMap();
      });

      document.getElementById('btn-read-q').addEventListener('click', () => {
        NS.Audio.speak(q.speakText || q.prompt, true);
      });

      document.getElementById('btn-show-tip').addEventListener('click', () => {
        NS.Audio.playClick();
        const targetIsland = NS.getIslandById(qIslandId) || run.island;
        NS.App.openLessonModal(targetIsland);
      });

      // Auto speak if voiceOn
      if (NS.AppState.get().voiceOn) {
        NS.Audio.speak(q.speakText || q.prompt, false);
      }

      const arena = document.getElementById('game-arena');
      const helpers = {
        onCorrect: (detailMsg) => this.handleCorrect(detailMsg),
        onWrong: (hintMsg) => this.handleWrong(hintMsg),
        isLocked: () => !this.activeRun || this.activeRun.locked
      };

      qModule.renderQuestion(arena, q, helpers);
    },

    handleCorrect(detailMsg) {
      const run = this.activeRun;
      if (!run || run.locked) return;
      run.locked = true;
      run.combo += 1;

      const q = run.questions[run.index];
      const qIslandId = q._overrideIslandId || run.islandId;
      const firstTry = !run.currentTriedWrong;
      if (firstTry) run.firstTryCorrectCount += 1;

      NS.AppState.recordQuestionResult(qIslandId, firstTry);
      NS.Audio.playCorrect(run.combo);
      NS.Mascot.celebrateCorrect(run.combo);
      if (NS.AppState.get().voiceOn) {
        NS.Audio.speak(run.combo >= 2 ? `答对啦！${run.combo}连击太棒了！` : '答对啦！真棒！', false);
      }

      const avatar = document.getElementById('coach-avatar');
      if (avatar) {
        avatar.innerHTML = NS.Mascot.renderSvg('cheering', 66);
        avatar.classList.add('anim-joy');
      }

      const praise = detailMsg || q.correctText || NS.pickOne(PRAISES);
      const isLast = run.index >= run.questions.length - 1;
      const slot = document.getElementById('feedback-slot');
      if (slot) {
        slot.innerHTML = `
          <div class="feedback-banner is-correct">
            <span>🎉 ${praise}</span>
            <button id="btn-next-q" class="btn-3d btn-green btn-sm next-btn-pulse">
              ${isLast ? '领取宝箱 🎁' : '下一题 →'}
            </button>
          </div>
        `;
        document.getElementById('btn-next-q').addEventListener('click', () => {
          NS.Audio.playClick();
          this.advance();
        });
      }

      // Update progress bar immediately
      const fill = document.querySelector('.progress-fill');
      if (fill) {
        fill.style.width = `${Math.round(((run.index + 1) / run.questions.length) * 100)}%`;
      }
    },

    handleWrong(hintMsg) {
      const run = this.activeRun;
      if (!run || run.locked) return;

      const q = run.questions[run.index];
      const qIslandId = q._overrideIslandId || run.islandId;

      if (!run.currentTriedWrong) {
        run.currentTriedWrong = true;
        run.combo = 0;
        NS.AppState.addMistake({
          islandId: qIslandId,
          prompt: q.mistakePrompt || q.prompt,
          answerText: String(q.answerText || ''),
          explanation: q.explanation || hintMsg || '',
          options: q.mistakeOptions || null
        });
      }

      NS.Audio.playWrong();
      const avatar = document.getElementById('coach-avatar');
      if (avatar) {
        avatar.innerHTML = NS.Mascot.renderSvg('thinking', 66);
        avatar.classList.remove('anim-wiggle');
        void avatar.offsetWidth;
        avatar.classList.add('anim-wiggle');
      }

      const tip = hintMsg || q.hint || '差一点点哦，再仔细看看再试一次！';
      const slot = document.getElementById('feedback-slot');
      if (slot) {
        slot.innerHTML = `
          <div class="feedback-banner is-wrong">
            <span>💡 ${tip}</span>
            <button id="btn-skip-explain" class="btn-lesson-mini">看解析并跳过</button>
          </div>
        `;
        document.getElementById('btn-skip-explain').addEventListener('click', () => {
          NS.Audio.playClick();
          run.locked = true;
          NS.AppState.recordQuestionResult(qIslandId, false);
          slot.innerHTML = `
            <div class="feedback-banner is-wrong">
              <span>📘 正确答案：<strong>${q.answerText || ''}</strong>。${q.explanation || ''}</span>
              <button id="btn-next-q" class="btn-3d btn-amber btn-sm">我知道啦，下一题 →</button>
            </div>
          `;
          document.getElementById('btn-next-q').addEventListener('click', () => {
            NS.Audio.playClick();
            this.advance();
          });
        });
      }
    },

    advance() {
      const run = this.activeRun;
      if (!run) return;
      run.index += 1;
      if (run.index >= run.questions.length) {
        this.showVictory();
      } else {
        this.renderCurrentQuestion();
      }
    },

    showVictory() {
      const run = this.activeRun;
      const total = run.questions.length;
      const score = run.firstTryCorrectCount;
      const ratio = score / total;
      const stars = ratio >= 0.99 ? 3 : ratio >= 0.6 ? 2 : 1;
      const gemsEarned = run.mode === 'daily' ? 18 : 6 + stars * 3;

      if (run.mode === 'daily') {
        NS.AppState.markDailyDone(gemsEarned);
      } else {
        NS.AppState.completeStage(run.islandId, run.level, stars, gemsEarned);
      }

      NS.Audio.playVictory();
      NS.Mascot.launchConfetti(85);

      const main = document.getElementById('main-view');
      const hasNextLevel = run.mode === 'island' && run.level < 3;
      const msg = stars === 3
        ? '全对通关！你是当之无愧的数学小王者！'
        : stars === 2
          ? '表现真棒！再练习一次就能拿满 3 颗星哦！'
          : '成功完成冒险！去“错题本”复习一下会更厉害！';

      main.innerHTML = `
        <section class="game-shell">
          <div class="victory-panel anim-pop">
            <div class="anim-float" style="display:inline-block;">
              ${NS.Mascot.renderSvg('cheering', 118)}
            </div>
            <h1 style="margin:6px 0 4px;font-size:30px;">🎊 闯关成功！</h1>
            <p style="margin:0;color:var(--ink-body);font-weight:700;font-size:16px;">${msg}</p>

            <div class="victory-stars">
              ${[1, 2, 3].map((s, i) => `
                <span class="victory-star ${s <= stars ? 'earned' : 'empty'}" style="animation-delay:${i * 0.14}s">⭐</span>
              `).join('')}
            </div>

            <div class="victory-rewards">
              <div class="reward-chip">🎯 一次答对 ${score} / ${total} 题</div>
              <div class="reward-chip">💎 获得 +${gemsEarned} 魔法宝石</div>
            </div>

            <div class="victory-actions">
              <button id="btn-vic-map" class="btn-3d btn-white">🗺️ 返回冒险地图</button>
              <button id="btn-vic-replay" class="btn-3d btn-amber">🔄 再玩一次</button>
              ${hasNextLevel ? `<button id="btn-vic-next" class="btn-3d btn-green">🚀 挑战下一星</button>` : ''}
              <button id="btn-vic-tree" class="btn-3d btn-purple">🏡 去精灵树屋花宝石</button>
            </div>
          </div>
        </section>
      `;

      document.getElementById('btn-vic-map').addEventListener('click', () => {
        NS.Audio.playClick();
        NS.App.showWorldMap();
      });
      document.getElementById('btn-vic-replay').addEventListener('click', () => {
        NS.Audio.playClick();
        if (run.mode === 'daily') this.startDailyChallenge();
        else this.startIslandLevel(run.islandId, run.level);
      });
      if (hasNextLevel) {
        document.getElementById('btn-vic-next').addEventListener('click', () => {
          NS.Audio.playClick();
          this.startIslandLevel(run.islandId, run.level + 1);
        });
      }
      document.getElementById('btn-vic-tree').addEventListener('click', () => {
        NS.Audio.playClick();
        NS.App.showTreehouse();
      });
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
