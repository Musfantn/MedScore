/**
 * Thang điểm pc-ASPECTS (Posterior Circulation ASPECTS — Puetz et al., Stroke 2008)
 * Đánh giá nhồi máu não tuần hoàn sau (hệ sống–nền): bắt đầu 10 điểm, trừ theo 8 vùng.
 * - Đồi thị P/T: -1 mỗi bên  |  Thùy chẩm (PCA) P/T: -1 mỗi bên  |  Tiểu não P/T: -1 mỗi bên
 * - Cuống não (Midbrain): -2  |  Cầu não (Pons): -2
 */
(function (global) {
  'use strict';

  const REGIONS = [
    { id: 'thal_r', label: 'Đồi thị Phải (P)', pts: 1, group: 'Trên lều' },
    { id: 'thal_l', label: 'Đồi thị Trái (T)', pts: 1, group: 'Trên lều' },
    { id: 'pca_r', label: 'Thùy chẩm / PCA Phải (P)', pts: 1, group: 'Trên lều' },
    { id: 'pca_l', label: 'Thùy chẩm / PCA Trái (T)', pts: 1, group: 'Trên lều' },
    { id: 'midbrain', label: 'Cuống não (Midbrain)', pts: 2, group: 'Thân não (-2đ)', danger: true },
    { id: 'pons', label: 'Cầu não (Pons)', pts: 2, group: 'Thân não (-2đ)', danger: true },
    { id: 'cereb_r', label: 'Bán cầu tiểu não Phải (P)', pts: 1, group: 'Tiểu não' },
    { id: 'cereb_l', label: 'Bán cầu tiểu não Trái (T)', pts: 1, group: 'Tiểu não' }
  ];

  function getTier(score) {
    if (score >= 8) return { tier: 'good', label: 'Tổn thương nhẹ (8–10 điểm)', desc: 'Tiên lượng phục hồi chức năng thuận lợi khi tái thông sớm tắc động mạch thân nền (BAO).' };
    if (score >= 6) return { tier: 'mod', label: 'Tổn thương trung bình (6–7 điểm)', desc: 'Vẫn có lợi ích cân nhắc lấy huyết khối cơ học (EVT) theo chọn lọc (ATTENTION / BAOCHE).' };
    return { tier: 'severe', label: 'Tổn thương nặng (< 6 điểm)', desc: 'Nguy cơ tàn phế nặng / tử vong cao (đặc biệt khi tổn thương cầu não/cuống não); cần hội chẩn đa chuyên khoa rất thận trọng.' };
  }

  function renderPcSvg(selected) {
    const cls = (id) => `aspects-region ${id === 'midbrain' || id === 'pons' ? 'subcortical' : 'cortical'} ${selected.has(id) ? 'is-selected' : ''}`;
    return `
      <div class="mini-svg-card">
        <svg viewBox="0 0 360 220" xmlns="http://www.w3.org/2000/svg" aria-label="Sơ đồ 8 vùng pc-ASPECTS">
          <!-- Slice 1: Thalamus & PCA Occipital -->
          <text x="95" y="18" font-size="11" font-weight="700" fill="#e2e8f0" text-anchor="middle">Tầng Đồi thị – Chẩm</text>
          <text x="14" y="114" font-size="10" font-weight="700" fill="#38bdf8">P</text>
          <text x="171" y="114" font-size="10" font-weight="700" fill="#38bdf8">T</text>
          <ellipse cx="95" cy="110" rx="68" ry="82" fill="#152036" stroke="#475569" stroke-width="3"/>
          <path class="${cls('thal_r')}" data-pcid="thal_r" d="M 92,82 C 74,80 64,95 66,112 C 68,125 80,128 92,122 Z"/>
          <path class="${cls('thal_l')}" data-pcid="thal_l" d="M 98,82 C 116,80 126,95 124,112 C 122,125 110,128 98,122 Z"/>
          <path class="${cls('pca_r')}" data-pcid="pca_r" d="M 93,132 L 42,148 C 52,175 72,188 93,188 Z"/>
          <path class="${cls('pca_l')}" data-pcid="pca_l" d="M 97,132 L 148,148 C 138,175 118,188 97,188 Z"/>
          <text class="region-svg-label small" x="79" y="106">Đồi P</text>
          <text class="region-svg-label small" x="111" y="106">Đồi T</text>
          <text class="region-svg-label small" x="73" y="160">PCA P</text>
          <text class="region-svg-label small" x="117" y="160">PCA T</text>

          <!-- Slice 2: Midbrain / Pons / Cerebellum -->
          <text x="270" y="18" font-size="11" font-weight="700" fill="#e2e8f0" text-anchor="middle">Tầng Thân não – Tiểu não</text>
          <text x="190" y="114" font-size="10" font-weight="700" fill="#38bdf8">P</text>
          <text x="344" y="114" font-size="10" font-weight="700" fill="#38bdf8">T</text>
          <path class="${cls('midbrain')}" data-pcid="midbrain" d="M 244,44 C 244,36 258,36 264,46 L 270,52 L 276,46 C 282,36 296,36 296,44 C 296,64 286,78 270,78 C 254,78 244,64 244,44 Z"/>
          <ellipse class="${cls('pons')}" data-pcid="pons" cx="270" cy="112" rx="28" ry="21"/>
          <path class="${cls('cereb_r')}" data-pcid="cereb_r" d="M 268,140 C 240,136 206,120 202,150 C 200,178 232,196 268,194 Z"/>
          <path class="${cls('cereb_l')}" data-pcid="cereb_l" d="M 272,140 C 300,136 334,120 338,150 C 340,178 308,196 272,194 Z"/>
          <text class="region-svg-label small" x="270" y="58">Cuống (-2)</text>
          <text class="region-svg-label small" x="270" y="112">Cầu (-2)</text>
          <text class="region-svg-label small" x="234" y="164">Tiểu não P</text>
          <text class="region-svg-label small" x="306" y="164">Tiểu não T</text>
        </svg>
        <div class="mini-svg-caption">Nhấp trực tiếp vùng tổn thương • Quy ước CĐHA: P bên trái ảnh, T bên phải ảnh • Cuống não &amp; Cầu não mỗi vùng trừ <strong>2 điểm</strong></div>
      </div>
    `;
  }

  function mountPcAspectsTool(container, ctx) {
    const ui = global.MedUI;
    const state = {
      selected: new Set(),
      modality: 'NCCT'
    };

    function render() {
      let deducted = 0;
      const picked = [];
      REGIONS.forEach((r) => {
        if (state.selected.has(r.id)) {
          deducted += r.pts;
          picked.push(r);
        }
      });
      const score = Math.max(0, 10 - deducted);
      const t = getTier(score);

      ctx.setLivePill(`<span style="color:${ui.tierColorVar(t.tier)};">pc-ASPECTS: ${score}/10</span><span style="color:var(--text-muted);font-weight:500;">• ${state.modality}</span>`);

      const report = [
        `ĐÁNH GIÁ NHỒI MÁU TUẦN HOÀN SAU — pc-ASPECTS (${state.modality})`,
        `- Tổng điểm pc-ASPECTS: ${score}/10 điểm (trừ ${deducted} điểm)`,
        picked.length ? `- Các vùng tổn thương: ${picked.map((p) => `${p.label} (-${p.pts}đ)`).join('; ')}` : '- Không ghi nhận dấu hiệu thiếu máu sớm rõ ở tuần hoàn sau.',
        `- Nhận định: ${t.label} — ${t.desc}`
      ].join('\n');

      container.innerHTML = `
        <div class="tool-grid">
          <div class="tool-main-col">
            <section class="card">
              <div class="card-header">
                <h2 class="card-title">Sơ đồ tương tác 8 vùng pc-ASPECTS (hệ sống–nền)</h2>
                <div class="toolbar-group">
                  <div class="segmented">
                    <button type="button" data-pcmod="NCCT" class="${state.modality === 'NCCT' ? 'active' : ''}">CT / CTA-SI</button>
                    <button type="button" data-pcmod="DWI" class="${state.modality === 'DWI' ? 'active' : ''}">MRI (DWI)</button>
                  </div>
                  <button type="button" id="pcResetBtn" class="btn btn-danger-soft btn-sm">Làm lại</button>
                </div>
              </div>
              <div class="card-body">
                ${renderPcSvg(state.selected)}
              </div>
              <div class="form-section">
                <div class="form-section-title">Chọn nhanh theo danh sách vùng (tổng trừ tối đa 10 điểm)</div>
                <div class="option-grid">
                  ${REGIONS.map((r) => {
                    const sel = state.selected.has(r.id);
                    return `
                      <button type="button" class="check-item ${r.danger ? 'is-danger' : ''} ${sel ? 'is-selected' : ''}" data-pcid="${r.id}">
                        <span class="check-item-left"><span class="check-box">${sel ? '✓' : ''}</span><span class="check-text-title">${ui.esc(r.label)}</span></span>
                        <span class="pt-badge">-${r.pts}đ</span>
                      </button>`;
                  }).join('')}
                </div>
              </div>
            </section>
          </div>

          <aside class="summary-column">
            ${ui.renderResultHero({
              title: `Điểm pc-ASPECTS (${state.modality})`,
              bigText: `${score} / 10`,
              subText: `${t.label} — ${t.desc}`,
              tier: t.tier,
              pillText: `Trừ ${deducted} điểm`,
              metrics: [
                { label: 'Thân não', value: `${state.selected.has('midbrain') || state.selected.has('pons') ? 'Có tổn thương' : 'Nguyên vẹn'}`, color: state.selected.has('midbrain') || state.selected.has('pons') ? 'var(--score-severe)' : 'var(--score-good)' },
                { label: 'Số vùng chọn', value: `${picked.length}/8 vùng` }
              ]
            })}
            ${ui.renderReportCard({ idPrefix: 'pc', text: report })}
          </aside>
        </div>

        <section class="card reference-section">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-tab="refs" role="tab">Tài liệu tham khảo</button>
          </div>
          <div class="tab-panel active" data-panel="refs">
            <ol class="ref-list">
              <li>Puetz V, Sylaja PN, Coutts SB, et al. Extent of hypoattenuation on CT angiography source images predicts functional outcome in patients with basilar artery occlusion. <em>Stroke</em>. 2008;39(9):2485–2490.</li>
              <li><strong>Thử nghiệm lâm sàng gần đây:</strong> ATTENTION (NEJM 2022) &amp; BAOCHE (NEJM 2022) sử dụng ngưỡng <code>pc-ASPECTS ≥ 6</code> để lựa chọn bệnh nhân tắc động mạch thân nền lấy huyết khối cơ học.</li>
            </ol>
          </div>
        </section>
      `;

      container.querySelectorAll('[data-pcid]').forEach((el) => {
        el.addEventListener('click', () => {
          const id = el.getAttribute('data-pcid');
          if (state.selected.has(id)) state.selected.delete(id);
          else state.selected.add(id);
          render();
        });
      });
      container.querySelectorAll('[data-pcmod]').forEach((b) => b.addEventListener('click', () => { state.modality = b.getAttribute('data-pcmod'); render(); }));
      container.querySelector('#pcResetBtn').addEventListener('click', () => { state.selected.clear(); render(); ctx.showToast('Đã đặt lại pc-ASPECTS về 10/10'); });
      ui.bindReportCard(container, 'pc', ctx, 'Đã sao chép kết quả pc-ASPECTS');
      ui.bindTabs(container);
    }

    render();
  }

  global.MedTools.register({
    id: 'pc-aspects',
    name: 'Thang điểm pc-ASPECTS (Tuần hoàn sau)',
    shortName: 'pc-ASPECTS',
    category: 'Thần kinh • Đột quỵ',
    description: 'Nhồi máu hệ sống–nền (10đ) • Sơ đồ tương tác',
    modalities: ['CT', 'MRI'],
    keywords: ['pc-aspects', 'tuan hoan sau', 'than nao', 'tieu nao', 'cau nao', 'pca', 'bao'],
    status: 'ready',
    mount: mountPcAspectsTool
  });
})(window);
