/**
 * Thang điểm Fazekas (Bệnh chất trắng mạch máu nhỏ) & Scheltens MTA (Teo thùy thái dương trong) trên MRI não
 */
(function (global) {
  'use strict';

  const FAZEKAS_PWM = [
    { v: 0, label: 'Độ 0 — Không có tổn thương' },
    { v: 1, label: 'Độ 1 — Dải mảnh hoặc "mũ" nhỏ quanh sừng não thất (caps / pencil-thin lining)' },
    { v: 2, label: 'Độ 2 — Vầng sáng trơn nhẵn quanh não thất (smooth halo)' },
    { v: 3, label: 'Độ 3 — Dải không đều lan sâu vào chất trắng dưới vỏ' }
  ];

  const FAZEKAS_DWM = [
    { v: 0, label: 'Độ 0 — Không có tổn thương' },
    { v: 1, label: 'Độ 1 — Các ổ nhỏ dạng chấm rời rạc (punctate foci)' },
    { v: 2, label: 'Độ 2 — Bắt đầu hợp lưu (beginning confluence)' },
    { v: 3, label: 'Độ 3 — Các đám hợp lưu lớn lan rộng (large confluent areas)' }
  ];

  const MTA_LEVELS = [
    { v: 0, label: 'MTA 0 — Bình thường: khe mạch mạc, sừng thái dương & chiều cao hải mã bình thường.' },
    { v: 1, label: 'MTA 1 — Giãn nhẹ khe mạch mạc đơn thuần.' },
    { v: 2, label: 'MTA 2 — Giãn vừa khe mạch mạc, giãn nhẹ sừng thái dương & giảm nhẹ chiều cao hải mã.' },
    { v: 3, label: 'MTA 3 — Giãn rõ khe mạch mạc, giãn vừa sừng thái dương & teo vừa hải mã.' },
    { v: 4, label: 'MTA 4 — Teo nặng: giãn rất rộng khe mạch mạc & sừng thái dương, mất chiều cao hải mã rõ.' }
  ];

  function mountFazekasMtaTool(container, ctx) {
    const ui = global.MedUI;
    const state = {
      pwm: 1,
      dwm: 1,
      mtaR: 1,
      mtaL: 1,
      ageGe75: false
    };

    function render() {
      const fMax = Math.max(state.pwm, state.dwm);
      const fTier = fMax === 0 ? 'good' : fMax === 1 ? 'good' : fMax === 2 ? 'mod' : 'severe';
      const mtaCutoff = state.ageGe75 ? 3 : 2;
      const mtaMax = Math.max(state.mtaR, state.mtaL);
      const mtaAbnormal = mtaMax >= mtaCutoff;
      const mtaTier = mtaAbnormal ? (mtaMax >= 3 ? 'severe' : 'large') : 'good';

      ctx.setLivePill(
        `<span style="color:${ui.tierColorVar(fTier)};">Fazekas: ${fMax}</span>` +
        `<span style="color:var(--text-muted);font-weight:500;">•</span>` +
        `<span style="color:${ui.tierColorVar(mtaTier)};">MTA: P${state.mtaR}/T${state.mtaL}</span>`
      );

      const report = [
        `ĐÁNH GIÁ MRI SỌ NÃO — FAZEKAS & SCHELTENS MTA`,
        `- Bệnh chất trắng do bệnh mạch máu nhỏ (Fazekas, T2/FLAIR):`,
        `  + Chất trắng quanh não thất (PWM): Độ ${state.pwm}`,
        `  + Chất trắng sâu (DWM): Độ ${state.dwm}`,
        `  + Kết luận Fazekas tổng hợp: Độ ${fMax} (${fMax <= 1 ? 'nhẹ/thường gặp theo tuổi' : fMax === 2 ? 'mức độ trung bình' : 'mức độ nặng'}).`,
        `- Teo thùy thái dương trong (Scheltens MTA, Coronal T1W ngang cầu não trước):`,
        `  + Bên Phải: MTA ${state.mtaR} • Bên Trái: MTA ${state.mtaL} (Ngưỡng bất thường tuổi ${state.ageGe75 ? '≥ 75: MTA ≥ 3' : '< 75: MTA ≥ 2'})`,
        `  + Kết luận MTA: ${mtaAbnormal ? 'BẤT THƯỜNG (teo không cân xứng với tuổi — cần đối chiếu lâm sàng sa sút trí tuệ / Alzheimer).' : 'Trong giới hạn bình thường theo nhóm tuổi.'}`
      ].join('\n');

      container.innerHTML = `
        <div class="tool-grid">
          <div class="tool-main-col">
            <section class="card">
              <div class="card-header"><h2 class="card-title">1. Thang điểm Fazekas (T2W / FLAIR)</h2></div>
              <div class="form-section">
                <div class="form-section-title">Chất trắng quanh não thất (PWM)</div>
                <div class="check-list">
                  ${FAZEKAS_PWM.map((o) => `<button type="button" class="option-card ${state.pwm === o.v ? 'is-selected' : ''}" data-pwm="${o.v}"><span class="option-card-title">${ui.esc(o.label)}</span></button>`).join('')}
                </div>
              </div>
              <div class="form-section">
                <div class="form-section-title">Chất trắng sâu (DWM)</div>
                <div class="check-list">
                  ${FAZEKAS_DWM.map((o) => `<button type="button" class="option-card ${state.dwm === o.v ? 'is-selected' : ''}" data-dwm="${o.v}"><span class="option-card-title">${ui.esc(o.label)}</span></button>`).join('')}
                </div>
              </div>
            </section>

            <section class="card">
              <div class="card-header">
                <h2 class="card-title">2. Thang điểm Scheltens MTA (Coronal T1W ngang cầu não trước)</h2>
                <div class="segmented">
                  <button type="button" data-age75="0" class="${!state.ageGe75 ? 'active' : ''}">&lt; 75 tuổi</button>
                  <button type="button" data-age75="1" class="${state.ageGe75 ? 'active' : ''}">≥ 75 tuổi</button>
                </div>
              </div>
              <div class="form-section">
                <div class="option-grid">
                  <div>
                    <div class="form-section-title">Hải mã Phải (P)</div>
                    <div class="segmented" style="width:100%;justify-content:space-between;">
                      ${[0, 1, 2, 3, 4].map((v) => `<button type="button" style="flex:1;" data-mtar="${v}" class="${state.mtaR === v ? 'active' : ''}">${v}</button>`).join('')}
                    </div>
                  </div>
                  <div>
                    <div class="form-section-title">Hải mã Trái (T)</div>
                    <div class="segmented" style="width:100%;justify-content:space-between;">
                      ${[0, 1, 2, 3, 4].map((v) => `<button type="button" style="flex:1;" data-mtal="${v}" class="${state.mtaL === v ? 'active' : ''}">${v}</button>`).join('')}
                    </div>
                  </div>
                </div>
                <div class="check-list" style="margin-top:10px;">
                  ${MTA_LEVELS.map((m) => `<div style="font-size:12.2px;color:${m.v === state.mtaR || m.v === state.mtaL ? 'var(--text-primary)' : 'var(--text-muted)'};padding:4px 8px;border-radius:6px;background:${m.v === state.mtaR || m.v === state.mtaL ? 'var(--accent-soft)' : 'transparent'};">${ui.esc(m.label)}</div>`).join('')}
                </div>
              </div>
            </section>
          </div>

          <aside class="summary-column">
            <div class="dual-score-grid">
              ${ui.renderResultHero({
                title: 'Fazekas',
                bigText: `Độ ${fMax}`,
                subText: `PWM ${state.pwm} • DWM ${state.dwm}`,
                tier: fTier
              })}
              ${ui.renderResultHero({
                title: 'Scheltens MTA',
                bigText: `P${state.mtaR} / T${state.mtaL}`,
                subText: mtaAbnormal ? `Bất thường (≥ ${mtaCutoff})` : `Bình thường theo tuổi`,
                tier: mtaTier
              })}
            </div>
            ${ui.renderReportCard({ idPrefix: 'fm', text: report })}
          </aside>
        </div>

        <section class="card reference-section">
          <div class="tabs-bar" role="tablist"><button type="button" class="tab-btn active" data-tab="refs" role="tab">Tài liệu tham khảo</button></div>
          <div class="tab-panel active" data-panel="refs">
            <ol class="ref-list">
              <li>Fazekas F, Chawluk JB, Alavi A, Hurtig HI, Zimmerman RA. MR signal abnormalities at 1.5 T in Alzheimer's dementia and normal aging. <em>AJR</em>. 1987;149(2):351–356.</li>
              <li>Scheltens P, Leys D, Barkhof F, et al. Atrophy of medial temporal lobes on MRI in "probable" Alzheimer's disease and normal ageing. <em>J Neurol Neurosurg Psychiatry</em>. 1992;55(10):967–972.</li>
            </ol>
          </div>
        </section>
      `;

      container.querySelectorAll('[data-pwm]').forEach((b) => b.addEventListener('click', () => { state.pwm = Number(b.getAttribute('data-pwm')); render(); }));
      container.querySelectorAll('[data-dwm]').forEach((b) => b.addEventListener('click', () => { state.dwm = Number(b.getAttribute('data-dwm')); render(); }));
      container.querySelectorAll('[data-mtar]').forEach((b) => b.addEventListener('click', () => { state.mtaR = Number(b.getAttribute('data-mtar')); render(); }));
      container.querySelectorAll('[data-mtal]').forEach((b) => b.addEventListener('click', () => { state.mtaL = Number(b.getAttribute('data-mtal')); render(); }));
      container.querySelectorAll('[data-age75]').forEach((b) => b.addEventListener('click', () => { state.ageGe75 = b.getAttribute('data-age75') === '1'; render(); }));
      ui.bindReportCard(container, 'fm', ctx, 'Đã sao chép kết quả Fazekas & MTA');
      ui.bindTabs(container);
    }

    render();
  }

  global.MedTools.register({
    id: 'fazekas-mta',
    name: 'Thang điểm Fazekas & Scheltens MTA (MRI não)',
    shortName: 'Fazekas & MTA',
    category: 'Thần kinh • Đột quỵ',
    description: 'Bệnh chất trắng mạch máu nhỏ & teo hải mã theo tuổi',
    modalities: ['MRI'],
    keywords: ['fazekas', 'mta', 'scheltens', 'teo nao', 'alzheimer', 'chat trang', 'mri nao'],
    status: 'ready',
    mount: mountFazekasMtaTool
  });
})(window);
