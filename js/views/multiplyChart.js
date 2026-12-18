(function (root) {
  const NS = (root.MathIsland = root.MathIsland || {});
  NS.Views = NS.Views || {};

  NS.Views.openMultiplyChart = function () {
    const rhymeFn = NS.Games['multiply-bubble'] && NS.Games['multiply-bubble'].rhymeText;

    let gridHtml = '';
    for (let r = 1; r <= 9; r++) {
      for (let c = 1; c <= 9; c++) {
        if (c > r) {
          gridHtml += `<div class="mult-cell empty"></div>`;
        } else {
          const prod = r * c;
          gridHtml += `
            <button class="mult-cell" data-a="${c}" data-b="${r}">
              <div class="num-font">${c}×${r}=${prod}</div>
            </button>
          `;
        }
      }
    }

    NS.App.openModal(`
      <div class="modal-header">
        <h2>📜 九九乘法魔法卷轴（点击任意一格听口诀）</h2>
        <button class="modal-close" data-close-modal>×</button>
      </div>
      <div id="mult-detail-banner" class="lesson-box" style="text-align:center;">
        <div style="font-size:20px;font-weight:900;color:#0369a1;">点下面任意一句口诀，查看它对应的乘法和除法魔法！</div>
      </div>
      <div class="mult-table-grid">${gridHtml}</div>
    `, (modalEl) => {
      const detail = modalEl.querySelector('#mult-detail-banner');
      modalEl.querySelectorAll('.mult-cell:not(.empty)').forEach((cell) => {
        cell.addEventListener('click', () => {
          NS.Audio.playPop();
          modalEl.querySelectorAll('.mult-cell.active').forEach((x) => x.classList.remove('active'));
          cell.classList.add('active');
          const a = Number(cell.dataset.a);
          const b = Number(cell.dataset.b);
          const p = a * b;
          const rhyme = rhymeFn ? rhymeFn(a, b) : `${a}乘${b}等于${p}`;
          detail.innerHTML = `
            <div style="font-size:26px;font-weight:900;color:#b45309;margin-bottom:6px;">✨ ${rhyme} ✨</div>
            <div style="font-size:16px;font-weight:800;color:var(--ink-body);">
              乘法：<strong>${a} × ${b} = ${p}</strong>${a !== b ? `，<strong>${b} × ${a} = ${p}</strong>` : ''}
              &nbsp;&nbsp;|&nbsp;&nbsp;
              除法求商：<strong>${p} ÷ ${a} = ${b}</strong>${a !== b ? `，<strong>${p} ÷ ${b} = ${a}</strong>` : ''}
            </div>
          `;
          NS.Audio.speak(rhyme, true);
        });
      });
    });
  };
})(typeof window !== 'undefined' ? window : globalThis);
