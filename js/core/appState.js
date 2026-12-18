(function (root) {
  const NS = (root.MathIsland = root.MathIsland || {});
  const STORAGE_KEY = 'math_sprite_adventure_g2_v1';

  const SHOP_CATALOG = [
    // Hats for Xiao Lizi
    { id: 'hat_none', type: 'hat', name: '原味小耳朵', icon: '🦊', cost: 0, desc: '清爽可爱的小栗子' },
    { id: 'hat_bow', type: 'hat', name: '彩虹蝴蝶结', icon: '🎀', cost: 12, desc: '戴上蝴蝶结，开心做数学！' },
    { id: 'hat_wizard', type: 'hat', name: '星光魔法帽', icon: '🧙', cost: 15, desc: '戴上它，口诀记得超快！' },
    { id: 'hat_crown', type: 'hat', name: '数学小皇冠', icon: '👑', cost: 25, desc: '闪闪发光的金牌小达人' },
    { id: 'hat_detective', type: 'hat', name: '福尔摩斯帽', icon: '🕵️', cost: 20, desc: '推理和找规律专属装备' },
    { id: 'hat_astro', type: 'hat', name: '火箭宇航盔', icon: '👩‍🚀', cost: 30, desc: '冲向宇宙的竖式工程师' },
    { id: 'hat_chef', type: 'hat', name: '烘焙小厨帽', icon: '👨‍🍳', cost: 18, desc: '装盒分蛋糕的小能手' },
    { id: 'hat_grad', type: 'hat', name: '学霸博士帽', icon: '🎓', cost: 40, desc: '二年级数学全能王者！' },

    // Treehouse Pets & Decor
    { id: 'pet_panda', type: 'pet', name: '算盘小熊猫', icon: '🐼', cost: 20, desc: '爱吃竹子也爱拨算盘' },
    { id: 'pet_dino', type: 'pet', name: '尺子小恐龙', icon: '🦖', cost: 25, desc: '尾巴正好长 3 米！' },
    { id: 'pet_unicorn', type: 'pet', name: '彩虹独角兽', icon: '🦄', cost: 35, desc: '会施展乘法彩虹魔法' },
    { id: 'pet_owl', type: 'pet', name: '钟表猫头鹰', icon: '🦉', cost: 22, desc: '每小时准时报时咕咕叫' },
    { id: 'pet_bunny', type: 'pet', name: '野餐小白兔', icon: '🐰', cost: 16, desc: '最擅长公平平均分萝卜' },
    { id: 'pet_robot', type: 'pet', name: '逻辑机器猫', icon: '🤖', cost: 32, desc: '混合运算零失误伙伴' }
  ];

  function createDefaultState() {
    return {
      gems: 15, // Starter gems so kids can try the treehouse quickly
      streak: 0,
      maxStreak: 0,
      soundOn: true,
      voiceOn: false,
      activeSemester: 1,
      equippedHat: 'hat_none',
      ownedItems: ['hat_none'],
      islandProgress: {},
      mistakes: [],
      dailyDoneDate: '',
      totalAnswered: 0,
      totalCorrect: 0
    };
  }

  function loadState() {
    const fallback = createDefaultState();
    try {
      if (typeof localStorage === 'undefined') return fallback;
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return Object.assign(fallback, parsed, {
        ownedItems: Array.isArray(parsed.ownedItems) ? parsed.ownedItems : ['hat_none'],
        islandProgress: parsed.islandProgress && typeof parsed.islandProgress === 'object' ? parsed.islandProgress : {},
        mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes : []
      });
    } catch (e) {
      return fallback;
    }
  }

  let state = loadState();
  const listeners = [];

  function saveState() {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      }
    } catch (e) {
      // Ignore storage quota errors
    }
    listeners.forEach((fn) => {
      try { fn(state); } catch (e) {}
    });
  }

  function ensureIsland(islandId) {
    if (!state.islandProgress[islandId]) {
      state.islandProgress[islandId] = {
        levels: { 1: 0, 2: 0, 3: 0 },
        played: 0,
        correct: 0,
        total: 0
      };
    }
    return state.islandProgress[islandId];
  }

  NS.SHOP_CATALOG = SHOP_CATALOG;

  NS.AppState = {
    get() {
      return state;
    },
    subscribe(fn) {
      listeners.push(fn);
    },
    setActiveSemester(sem) {
      state.activeSemester = sem === 2 ? 2 : 1;
      saveState();
    },
    toggleSound() {
      state.soundOn = !state.soundOn;
      saveState();
      return state.soundOn;
    },
    toggleVoice() {
      state.voiceOn = !state.voiceOn;
      saveState();
      return state.voiceOn;
    },
    getIslandProgress(islandId) {
      return ensureIsland(islandId);
    },
    getIslandStars(islandId) {
      const p = ensureIsland(islandId);
      return (p.levels[1] || 0) + (p.levels[2] || 0) + (p.levels[3] || 0);
    },
    getTotalStars() {
      return Object.keys(state.islandProgress).reduce((sum, id) => sum + this.getIslandStars(id), 0);
    },
    getMaxPossibleStars() {
      const count = (NS.CURRICULUM && NS.CURRICULUM.length) || 12;
      return count * 9;
    },
    recordQuestionResult(islandId, isCorrect) {
      const p = ensureIsland(islandId);
      p.total += 1;
      state.totalAnswered += 1;
      if (isCorrect) {
        p.correct += 1;
        state.totalCorrect += 1;
        state.streak += 1;
        if (state.streak > state.maxStreak) state.maxStreak = state.streak;
      } else {
        state.streak = 0;
      }
      saveState();
    },
    completeStage(islandId, level, starsEarned, gemsEarned) {
      const p = ensureIsland(islandId);
      p.played += 1;
      const prev = p.levels[level] || 0;
      if (starsEarned > prev) {
        p.levels[level] = starsEarned;
      }
      state.gems += gemsEarned;
      saveState();
    },
    markDailyDone(gemsEarned) {
      const today = new Date().toISOString().slice(0, 10);
      state.dailyDoneDate = today;
      state.gems += gemsEarned;
      saveState();
    },
    isDailyDoneToday() {
      const today = new Date().toISOString().slice(0, 10);
      return state.dailyDoneDate === today;
    },
    addMistake(entry) {
      // Avoid exact duplicate prompts
      const exists = state.mistakes.some(
        (m) => m.islandId === entry.islandId && m.prompt === entry.prompt && m.answerText === entry.answerText
      );
      if (!exists) {
        state.mistakes.unshift({
          id: 'm_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
          islandId: entry.islandId,
          prompt: entry.prompt,
          answerText: entry.answerText,
          explanation: entry.explanation || '',
          options: entry.options || null,
          createdAt: new Date().toISOString()
        });
        if (state.mistakes.length > 40) state.mistakes.pop();
        saveState();
      }
    },
    resolveMistake(mistakeId, bonusGems = 3) {
      state.mistakes = state.mistakes.filter((m) => m.id !== mistakeId);
      state.gems += bonusGems;
      saveState();
    },
    buyItem(itemId) {
      const item = SHOP_CATALOG.find((x) => x.id === itemId);
      if (!item) return { ok: false, reason: '未找到物品' };
      if (state.ownedItems.includes(itemId)) return { ok: true, alreadyOwned: true };
      if (state.gems < item.cost) return { ok: false, reason: '宝石还差一点点，去闯关收集吧！' };
      state.gems -= item.cost;
      state.ownedItems.push(itemId);
      if (item.type === 'hat') state.equippedHat = itemId;
      saveState();
      return { ok: true, item };
    },
    equipHat(hatId) {
      if (state.ownedItems.includes(hatId)) {
        state.equippedHat = hatId;
        saveState();
      }
    },
    resetAll() {
      state = createDefaultState();
      saveState();
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
