(function (root) {
  const NS = (root.MathIsland = root.MathIsland || {});

  function hatSvg(hatId) {
    switch (hatId) {
      case 'hat_bow':
        return `
          <g transform="translate(50,24)">
            <path d="M-2,0 L-18,-10 Q-22,0 -18,10 Z" fill="#fb7185" stroke="#be123c" stroke-width="2" stroke-linejoin="round"/>
            <path d="M2,0 L18,-10 Q22,0 18,10 Z" fill="#fb7185" stroke="#be123c" stroke-width="2" stroke-linejoin="round"/>
            <circle cx="0" cy="0" r="5" fill="#fde047" stroke="#b45309" stroke-width="2"/>
          </g>`;
      case 'hat_wizard':
        return `
          <g transform="translate(50,18)">
            <ellipse cx="0" cy="8" rx="28" ry="6" fill="#6366f1" stroke="#312e81" stroke-width="2"/>
            <path d="M-18,7 L0,-24 L18,7 Z" fill="#8b5cf6" stroke="#312e81" stroke-width="2"/>
            <text x="-5" y="1" font-size="11" fill="#fde047">★</text>
          </g>`;
      case 'hat_crown':
        return `
          <g transform="translate(50,16)">
            <path d="M-18,10 L-15,-8 L-5,2 L0,-12 L5,2 L15,-8 L18,10 Z" fill="#fbbf24" stroke="#b45309" stroke-width="2" stroke-linejoin="round"/>
            <circle cx="0" cy="4" r="3" fill="#ef4444"/>
          </g>`;
      case 'hat_detective':
        return `
          <g transform="translate(50,18)">
            <ellipse cx="0" cy="8" rx="26" ry="6" fill="#92400e" stroke="#451a03" stroke-width="2"/>
            <path d="M-17,6 Q0,-12 17,6 Z" fill="#b45309" stroke="#451a03" stroke-width="2"/>
            <rect x="-15" y="2" width="30" height="4" fill="#fbbf24"/>
          </g>`;
      case 'hat_astro':
        return `
          <g>
            <circle cx="50" cy="54" r="41" fill="rgba(186,230,253,0.22)" stroke="#38bdf8" stroke-width="3" stroke-dasharray="6 3"/>
            <circle cx="77" cy="30" r="5" fill="#ffffff" opacity="0.75"/>
          </g>`;
      case 'hat_chef':
        return `
          <g transform="translate(50,14)">
            <circle cx="-11" cy="-2" r="10" fill="#ffffff" stroke="#94a3b8" stroke-width="2"/>
            <circle cx="0" cy="-6" r="11" fill="#ffffff" stroke="#94a3b8" stroke-width="2"/>
            <circle cx="11" cy="-2" r="10" fill="#ffffff" stroke="#94a3b8" stroke-width="2"/>
            <rect x="-16" y="4" width="32" height="9" rx="3" fill="#ffffff" stroke="#94a3b8" stroke-width="2"/>
          </g>`;
      case 'hat_grad':
        return `
          <g transform="translate(50,18)">
            <polygon points="0,-10 26,0 0,10 -26,0" fill="#1e293b" stroke="#0f172a" stroke-width="2"/>
            <rect x="-13" y="4" width="26" height="8" rx="2" fill="#334155"/>
            <line x1="20" y1="2" x2="22" y2="15" stroke="#fbbf24" stroke-width="2.5"/>
            <circle cx="22" cy="16" r="3" fill="#fbbf24"/>
          </g>`;
      default:
        return '';
    }
  }

  function faceSvg(mood) {
    if (mood === 'excited' || mood === 'cheering') {
      return `
        <path d="M33,52 Q38,44 43,52" fill="none" stroke="#1e293b" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M57,52 Q62,44 67,52" fill="none" stroke="#1e293b" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M42,63 Q50,74 58,63 Z" fill="#ef4444" stroke="#1e293b" stroke-width="2"/>
      `;
    }
    if (mood === 'thinking') {
      return `
        <circle cx="38" cy="51" r="4.5" fill="#1e293b"/>
        <circle cx="39.5" cy="49.5" r="1.6" fill="#ffffff"/>
        <circle cx="62" cy="49" r="4.5" fill="#1e293b"/>
        <circle cx="63.5" cy="47.5" r="1.6" fill="#ffffff"/>
        <path d="M45,65 Q50,62 56,65" fill="none" stroke="#1e293b" stroke-width="2.8" stroke-linecap="round"/>
      `;
    }
    if (mood === 'oops') {
      return `
        <circle cx="38" cy="52" r="4.2" fill="#1e293b"/>
        <circle cx="62" cy="52" r="4.2" fill="#1e293b"/>
        <circle cx="50" cy="65" r="4.5" fill="#fb7185" stroke="#1e293b" stroke-width="2"/>
      `;
    }
    // happy default
    return `
      <circle cx="38" cy="51" r="4.8" fill="#1e293b"/>
      <circle cx="39.6" cy="49.2" r="1.8" fill="#ffffff"/>
      <circle cx="62" cy="51" r="4.8" fill="#1e293b"/>
      <circle cx="63.6" cy="49.2" r="1.8" fill="#ffffff"/>
      <path d="M43,63 Q50,71 57,63" fill="none" stroke="#1e293b" stroke-width="3" stroke-linecap="round"/>
    `;
  }

  NS.Mascot = {
    renderSvg(mood = 'happy', size = 84, overrideHat = null) {
      const hatId = overrideHat !== null
        ? overrideHat
        : (NS.AppState ? NS.AppState.get().equippedHat : 'hat_none');
      return `
        <svg viewBox="0 0 100 100" width="${size}" height="${size}" aria-label="小栗子精灵">
          <!-- Cute Fox/Sprite Ears -->
          <path d="M22,42 L15,15 L40,28 Z" fill="#fb923c" stroke="#c2410c" stroke-width="2.5" stroke-linejoin="round"/>
          <path d="M24,37 L21,22 L35,30 Z" fill="#fed7aa"/>
          <path d="M78,42 L85,15 L60,28 Z" fill="#fb923c" stroke="#c2410c" stroke-width="2.5" stroke-linejoin="round"/>
          <path d="M76,37 L79,22 L65,30 Z" fill="#fed7aa"/>

          <!-- Head Base -->
          <ellipse cx="50" cy="55" rx="34" ry="30" fill="#fb923c" stroke="#c2410c" stroke-width="2.5"/>
          <!-- Cream Cheeks / Muzzle -->
          <path d="M19,58 Q30,79 50,82 Q70,79 81,58 Q68,54 50,62 Q32,54 19,58 Z" fill="#fff7ed"/>

          <!-- Rosy Blush -->
          <ellipse cx="29" cy="60" rx="5.5" ry="3.2" fill="#fda4af" opacity="0.75"/>
          <ellipse cx="71" cy="60" rx="5.5" ry="3.2" fill="#fda4af" opacity="0.75"/>

          <!-- Cute Nose -->
          <ellipse cx="50" cy="57" rx="3.5" ry="2.5" fill="#7c2d12"/>

          <!-- Expression -->
          ${faceSvg(mood)}

          <!-- Optional Hat -->
          ${hatSvg(hatId)}
        </svg>
      `;
    },

    launchConfetti(count = 65) {
      if (typeof document === 'undefined') return;
      const canvas = document.getElementById('confetti-canvas');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;

      const colors = ['#fbbf24', '#38bdf8', '#22c55e', '#fb7185', '#a78bfa', '#fb923c'];
      const particles = Array.from({ length: count }, () => ({
        x: canvas.width * (0.2 + Math.random() * 0.6),
        y: canvas.height * 0.35 + (Math.random() - 0.5) * 80,
        vx: (Math.random() - 0.5) * 14,
        vy: -Math.random() * 13 - 4,
        size: 6 + Math.random() * 7,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.25,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1
      }));

      let frame = 0;
      function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        let alive = false;
        particles.forEach((p) => {
          if (p.life <= 0) return;
          alive = true;
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.32;
          p.rot += p.vrot;
          p.life -= 0.014;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
          ctx.restore();
        });
        frame++;
        if (alive && frame < 110) {
          requestAnimationFrame(draw);
        } else {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
      }
      requestAnimationFrame(draw);
    },

    launchStarBurst(combo = 1) {
      if (typeof document === 'undefined') return;
      const canvas = document.getElementById('confetti-canvas');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;

      const cx = canvas.width * 0.5;
      const cy = canvas.height * 0.44;
      const count = Math.min(85, 38 + combo * 10);
      const colors = ['#facc15', '#fb923c', '#38bdf8', '#22c55e', '#f472b6', '#a78bfa'];

      const particles = Array.from({ length: count }, (_, idx) => {
        const angle = (Math.PI * 2 * idx) / count + (Math.random() - 0.5) * 0.35;
        const speed = 5 + Math.random() * 11;
        const shape = idx % 3 === 0 ? 'star' : idx % 3 === 1 ? 'circle' : 'ribbon';
        return {
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2.5,
          size: shape === 'star' ? 9 + Math.random() * 7 : 5 + Math.random() * 6,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.24,
          color: colors[Math.floor(Math.random() * colors.length)],
          shape,
          life: 1
        };
      });

      function drawFiveStar(c, r) {
        c.beginPath();
        for (let i = 0; i < 5; i++) {
          const outerA = (i * 2 * Math.PI) / 5 - Math.PI / 2;
          const innerA = outerA + Math.PI / 5;
          c.lineTo(Math.cos(outerA) * r, Math.sin(outerA) * r);
          c.lineTo(Math.cos(innerA) * (r * 0.46), Math.sin(innerA) * (r * 0.46));
        }
        c.closePath();
        c.fill();
      }

      let frame = 0;
      function tick() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        let alive = false;
        particles.forEach((p) => {
          if (p.life <= 0) return;
          alive = true;
          p.x += p.vx;
          p.y += p.vy;
          p.vx *= 0.98;
          p.vy += 0.28;
          p.rot += p.vrot;
          p.life -= 0.019;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          if (p.shape === 'star') {
            drawFiveStar(ctx, p.size);
          } else if (p.shape === 'circle') {
            ctx.beginPath();
            ctx.arc(0, 0, p.size * 0.55, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.6);
          }
          ctx.restore();
        });
        frame++;
        if (alive && frame < 72) {
          requestAnimationFrame(tick);
        } else {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
      }
      requestAnimationFrame(tick);
    },

    flyStarToHud() {
      if (typeof document === 'undefined') return;
      const target = document.querySelector('.stat-streak') || document.querySelector('.stat-stars');
      if (!target) return;
      const rect = target.getBoundingClientRect();
      const endX = rect.left + rect.width / 2;
      const endY = rect.top + rect.height / 2;
      const startX = window.innerWidth * 0.5;
      const startY = window.innerHeight * 0.46;

      ['⭐', '✨'].forEach((glyph, idx) => {
        const el = document.createElement('div');
        el.className = 'flying-star-token';
        el.textContent = glyph;
        el.style.left = `${startX + (idx === 0 ? -18 : 18)}px`;
        el.style.top = `${startY}px`;
        document.body.appendChild(el);

        setTimeout(() => {
          const dx = endX - (startX + (idx === 0 ? -18 : 18));
          const dy = endY - startY;
          el.style.transform = `translate(${dx}px, ${dy}px) scale(0.45) rotate(240deg)`;
          el.style.opacity = '0.2';
        }, 50 + idx * 90);

        setTimeout(() => {
          el.remove();
          if (idx === 0) {
            target.classList.remove('hud-pop');
            void target.offsetWidth;
            target.classList.add('hud-pop');
          }
        }, 820 + idx * 90);
      });
    },

    celebrateCorrect(combo = 1) {
      if (typeof document === 'undefined') return;

      // Remove any previous overlay cleanly
      document.querySelectorAll('.correct-burst-layer').forEach((n) => n.remove());

      const headlines = combo >= 4
        ? ['👑 数学小天才！', '🌟 势不可挡！']
        : combo === 3
          ? ['🔥 超厉害！', '🚀 太神啦！']
          : combo === 2
            ? ['✨ 太棒啦！', '🎉 连续答对！']
            : ['🎉 答对啦！', '🌟 真聪明！', '👏 好棒呀！'];

      // Always lead with "答对啦！" on first correct answer so kids see the iconic callout immediately
      const headline = combo === 1
        ? '🎉 答对啦！'
        : headlines[Math.floor(Math.random() * headlines.length)];

      const isMega = combo >= 3;
      const layer = document.createElement('div');
      layer.className = 'correct-burst-layer';
      layer.innerHTML = `
        <div class="burst-rays"></div>
        <div class="burst-card ${isMega ? 'is-mega' : ''}">
          <div style="margin-bottom:-4px;">${this.renderSvg('cheering', 84)}</div>
          <div class="burst-headline">${headline}</div>
          ${combo >= 2
            ? `<div class="burst-combo-pill">🔥 ${combo} 连击！超级棒！</div>`
            : `<div style="font-size:15px;font-weight:900;color:#15803d;">⭐ 离通关又近一步啦！</div>`}
        </div>
      `;
      document.body.appendChild(layer);

      // Golden-green aura pulse on the game card
      const shell = document.querySelector('.game-shell');
      if (shell) {
        shell.classList.remove('celebrate-pulse');
        void shell.offsetWidth;
        shell.classList.add('celebrate-pulse');
      }

      // Launch radial 5-point star fireworks + flying star to HUD
      this.launchStarBurst(combo);
      this.flyStarToHud();

      setTimeout(() => {
        layer.remove();
      }, 1520);
    },

    showToast(text) {
      if (typeof document === 'undefined') return;
      const container = document.getElementById('toast-container');
      if (!container) return;
      const el = document.createElement('div');
      el.className = 'toast-pill';
      el.textContent = text;
      container.appendChild(el);
      setTimeout(() => {
        el.style.opacity = '0';
        el.style.transition = 'opacity 0.25s ease';
        setTimeout(() => el.remove(), 260);
      }, 2200);
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
