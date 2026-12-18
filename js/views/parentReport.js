(function (root) {
  const NS = (root.MathIsland = root.MathIsland || {});
  NS.Views = NS.Views || {};

  NS.Views.openParentReport = function () {
    const st = NS.AppState.get();
    const totalStars = NS.AppState.getTotalStars();
    const maxStars = NS.AppState.getMaxPossibleStars();
    const acc = st.totalAnswered > 0 ? Math.round((st.totalCorrect / st.totalAnswered) * 100) : 0;

    // Identify units that could use more practice
    const weakUnits = NS.CURRICULUM.filter((c) => {
      const p = NS.AppState.getIslandProgress(c.id);
      return p.total >= 3 && (p.correct / p.total) < 0.75;
    });

    NS.App.openModal(`
      <div class="modal-header">
        <h2>👨‍👩‍👧 家长学习成长报告（人教版二年级同步）</h2>
        <button class="modal-close" data-close-modal>×</button>
      </div>

      <div class="report-summary-grid">
        <div class="report-kpi">
          <strong>${totalStars} / ${maxStars}</strong>
          <span>累计获得星星</span>
        </div>
        <div class="report-kpi">
          <strong>${st.totalAnswered}</strong>
          <span>累计练习题数</span>
        </div>
        <div class="report-kpi">
          <strong>${st.totalAnswered > 0 ? acc + '%' : '--'}</strong>
          <span>一次答对率</span>
        </div>
        <div class="report-kpi">
          <strong>${st.maxStreak}</strong>
          <span>最高连续答对</span>
        </div>
      </div>

      ${weakUnits.length > 0 ? `
        <div class="lesson-box" style="background:#fff7ed;border-color:#fdba74;">
          <strong>🎯 重点巩固建议：</strong>
          孩子近期在 <strong>${weakUnits.map((u) => u.title).join('、')}</strong> 正确率略低，建议配合“看秘籍”口诀再闯一次启蒙星或进阶星。
        </div>
      ` : `
        <div class="lesson-box">
          <strong>🌟 学习建议：</strong>
          全部 12 座知识岛均已自由开放！家长可以直接点击任意单元，和孩子同步复习学校当天学到的课本章节（完整覆盖 2025/2026 新人教版及经典人教版上下册）。
        </div>
      `}

      <h3 style="margin:14px 0 10px;font-size:17px;">📊 各单元掌握进度</h3>
      <div class="mastery-list">
        ${NS.CURRICULUM.map((c) => {
          const stars = NS.AppState.getIslandStars(c.id);
          const pct = Math.round((stars / 9) * 100);
          return `
            <div class="mastery-row">
              <span>${c.icon} ${c.title}</span>
              <div class="mastery-bar-bg">
                <div class="mastery-bar-fill" style="width:${pct}%;"></div>
              </div>
              <span style="text-align:right;color:var(--amber-dark);">⭐ ${stars}/9</span>
            </div>
          `;
        }).join('')}
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:20px;padding-top:14px;border-top:2px solid #f1f5f9;">
        <span style="font-size:12px;color:var(--ink-muted);">所有进度均保存在本机浏览器中，无需联网或注册账号。</span>
        <button id="btn-reset-all" class="btn-lesson-mini" style="color:#be123c;border-color:#fda4af;">清空重置进度</button>
      </div>
    `, (modalEl) => {
      modalEl.querySelector('#btn-reset-all').addEventListener('click', () => {
        if (window.confirm('确定要清空孩子的星星、宝石和闯关记录重新开始吗？')) {
          NS.AppState.resetAll();
          NS.App.closeModal();
          NS.App.showWorldMap();
          NS.Mascot.showToast('已重置全部冒险进度');
        }
      });
    });
  };
})(typeof window !== 'undefined' ? window : globalThis);
