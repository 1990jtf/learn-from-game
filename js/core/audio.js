(function (root) {
  const NS = (root.MathIsland = root.MathIsland || {});
  let audioCtx = null;

  function getCtx() {
    if (typeof window === 'undefined') return null;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function isSoundOn() {
    return !NS.AppState || NS.AppState.get().soundOn;
  }

  function tone(freq, duration, type = 'sine', volume = 0.16, startDelay = 0) {
    if (!isSoundOn()) return;
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime + startDelay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  NS.Audio = {
    playClick() {
      tone(520, 0.07, 'triangle', 0.12);
    },
    playTick() {
      tone(680, 0.045, 'sine', 0.09);
    },
    playPop() {
      tone(440, 0.06, 'sine', 0.13, 0);
      tone(760, 0.08, 'triangle', 0.12, 0.03);
    },
    playCorrect(combo = 1) {
      const shift = Math.min(combo - 1, 5) * 32;
      // Bright ascending major arpeggio + sparkling glockenspiel high bell
      tone(523.25 + shift, 0.13, 'triangle', 0.18, 0);
      tone(659.25 + shift, 0.14, 'triangle', 0.18, 0.07);
      tone(783.99 + shift, 0.16, 'triangle', 0.19, 0.14);
      tone(1046.5 + shift, 0.32, 'sine', 0.2, 0.21);
      // Shimmer sparkle harmonic
      tone(1567.98 + shift, 0.22, 'sine', 0.1, 0.25);
      if (combo >= 3) {
        tone(1318.5 + shift, 0.26, 'triangle', 0.14, 0.3);
      }
    },
    playWrong() {
      // Gentle encouraging soft boop, never harsh
      tone(300, 0.14, 'sine', 0.12, 0);
      tone(250, 0.18, 'sine', 0.11, 0.11);
    },
    playRocket() {
      tone(330, 0.12, 'triangle', 0.14, 0);
      tone(440, 0.12, 'triangle', 0.15, 0.08);
      tone(587, 0.14, 'triangle', 0.16, 0.16);
      tone(880, 0.35, 'sine', 0.18, 0.25);
    },
    playVictory() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      notes.forEach((n, idx) => {
        tone(n, idx === notes.length - 1 ? 0.42 : 0.16, 'triangle', 0.17, idx * 0.1);
      });
    },
    speak(text, force = false) {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      const voiceEnabled = force || (NS.AppState && NS.AppState.get().voiceOn);
      if (!voiceEnabled || !text) return;
      try {
        window.speechSynthesis.cancel();
        // Clean math symbols so Chinese TTS reads them naturally
        const clean = String(text)
          .replace(/×/g, '乘以')
          .replace(/÷/g, '除以')
          .replace(/=/g, '等于')
          .replace(/……/g, '余')
          .replace(/\+/g, '加')
          .replace(/-/g, '减')
          .replace(/[⭐💎🔥📏🧮✨🍓📐🧭⏰🍪⚡💎⚖️🔍]/g, '');
        const utter = new SpeechSynthesisUtterance(clean);
        utter.lang = 'zh-CN';
        utter.rate = 0.96;
        utter.pitch = 1.12;
        window.speechSynthesis.speak(utter);
      } catch (e) {}
    },
    stopSpeak() {
      try {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          window.speechSynthesis.cancel();
        }
      } catch (e) {}
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
