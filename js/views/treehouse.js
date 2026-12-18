(function (root) {
  const NS = (root.MathIsland = root.MathIsland || {});
  NS.Views = NS.Views || {};

  NS.Views.renderTreehouse = function (main) {
    const st = NS.AppState.get();
    const hats = NS.SHOP_CATALOG.filter((i) => i.type === 'hat');
    const pets = NS.SHOP_CATALOG.filter((i) => i.type === 'pet');
    const ownedPets = pets.filter((p) => st.ownedItems.includes(p.id));

    main.innerHTML = `
      <section class="game-shell">
        <div class="game-topbar">
          <button id="btn-th-back" class="btn-3d btn-white btn-sm">← 返回冒险地图</button>
          <div class="game-title-chip" style="background:#ffe4e6;color:#be123c;">🏡 小栗子的魔法树屋</div>
          <div class="stat-badge stat-gems">💎 现有宝石：${st.gems}</div>
        </div>

        <div class="treehouse-stage">
          <div style="font-size:15px;font-weight:900;color:#0369a1;background:rgba(255,255,255,0.85);padding:6px 16px;border-radius:999px;margin-bottom:14px;">
            ✨ 闯关赚宝石，给小栗子换魔法帽，邀请萌宠伙伴住进树屋吧！
          </div>
          <div class="treehouse-pets-row">
            ${ownedPets.slice(0, 3).map((p, i) => `
              <div class="anim-float" style="font-size:52px;animation-delay:${i * 0.4}s;" title="${p.name}">${p.icon}</div>
            `).join('')}

            <div id="th-mascot" class="anim-float" style="cursor:pointer;" title="摸摸小栗子">
              ${NS.Mascot.renderSvg('excited', 132)}
            </div>

            ${ownedPets.slice(3).map((p, i) => `
              <div class="anim-float" style="font-size:52px;animation-delay:${(i + 1) * 0.4}s;" title="${p.name}">${p.icon}</div>
            `).join('')}
          </div>
          <div style="margin-top:10px;font-size:14px;font-weight:800;color:#166534;">
            已入住萌宠伙伴：${ownedPets.length} / ${pets.length} 位
          </div>
        </div>

        <h3 style="margin:6px 0 12px;font-size:20px;">🎩 小栗子的魔法帽衣柜</h3>
        <div class="shop-grid" style="grid-template-columns:repeat(auto-fill, minmax(210px, 1fr));margin-bottom:24px;">
          ${hats.map((item) => {
            const owned = st.ownedItems.includes(item.id);
            const equipped = st.equippedHat === item.id;
            return `
              <div class="shop-item-card ${owned ? 'owned' : ''} ${equipped ? 'equipped' : ''}">
                <div style="font-size:40px;">${item.icon}</div>
                <strong style="font-size:15px;">${item.name}</strong>
                <small style="font-size:12px;color:var(--ink-muted);min-height:32px;">${item.desc}</small>
                ${equipped
                  ? `<button class="btn-3d btn-amber btn-sm" disabled>已戴上 ✓</button>`
                  : owned
                    ? `<button class="btn-3d btn-green btn-sm" data-equip="${item.id}">戴上它</button>`
                    : `<button class="btn-3d btn-sm" data-buy="${item.id}">💎 ${item.cost} 解锁</button>`
                }
              </div>
            `;
          }).join('')}
        </div>

        <h3 style="margin:6px 0 12px;font-size:20px;">🐾 树屋萌宠伙伴</h3>
        <div class="shop-grid">
          ${pets.map((item) => {
            const owned = st.ownedItems.includes(item.id);
            return `
              <div class="shop-item-card ${owned ? 'owned' : ''}">
                <div style="font-size:42px;">${item.icon}</div>
                <strong style="font-size:15px;">${item.name}</strong>
                <small style="font-size:12px;color:var(--ink-muted);min-height:32px;">${item.desc}</small>
                ${owned
                  ? `<button class="btn-3d btn-green btn-sm" disabled>已入住树屋 🏡</button>`
                  : `<button class="btn-3d btn-purple btn-sm" data-buy="${item.id}">💎 ${item.cost} 邀请</button>`
                }
              </div>
            `;
          }).join('')}
        </div>
      </section>
    `;

    main.querySelector('#btn-th-back').addEventListener('click', () => {
      NS.Audio.playClick();
      NS.App.showWorldMap();
    });

    main.querySelector('#th-mascot').addEventListener('click', () => {
      NS.Audio.playCorrect(3);
      NS.Mascot.showToast('小栗子开心得转圈圈：一起去闯更多关吧！');
    });

    main.querySelectorAll('[data-equip]').forEach((btn) => {
      btn.addEventListener('click', () => {
        NS.Audio.playPop();
        NS.AppState.equipHat(btn.dataset.equip);
        NS.Mascot.showToast('✨ 换装成功！小栗子太帅啦！');
        NS.Views.renderTreehouse(main);
      });
    });

    main.querySelectorAll('[data-buy]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const res = NS.AppState.buyItem(btn.dataset.buy);
        if (res.ok) {
          NS.Audio.playVictory();
          NS.Mascot.launchConfetti(45);
          NS.Mascot.showToast(`🎉 成功解锁【${res.item.name}】！`);
          NS.Views.renderTreehouse(main);
        } else {
          NS.Audio.playWrong();
          NS.Mascot.showToast(res.reason);
        }
      });
    });
  };
})(typeof window !== 'undefined' ? window : globalThis);
