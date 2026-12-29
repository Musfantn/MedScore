/**
 * Tiêu chuẩn Wells — Huyết khối tĩnh mạch sâu (DVT) & Thuyên tắc động mạch phổi (PE)
 */
(function (global) {
  'use strict';

  const DVT_ITEMS = [
    { id: 'cancer', label: 'Ung thư đang hoạt động (điều trị trong 6 tháng qua hoặc chăm sóc giảm nhẹ)', pts: 1 },
    { id: 'paralysis', label: 'Liệt, yếu chi hoặc mới bất động bó bột chi dưới', pts: 1 },
    { id: 'bedridden', label: 'Nằm tại giường ≥ 3 ngày hoặc đại phẫu trong vòng 12 tuần (gây mê/tê vùng)', pts: 1 },
    { id: 'tenderness', label: 'Ấn đau khu trú dọc hệ tĩnh mạch sâu chi dưới', pts: 1 },
    { id: 'whole_leg', label: 'Sưng toàn bộ một bên chân', pts: 1 },
    { id: 'calf', label: 'Sưng bắp chân > 3 cm so với bên lành (đo dưới lồi củ chày 10 cm)', pts: 1 },
    { id: 'pitting', label: 'Phù ấn lõm khu trú bên chân có triệu chứng', pts: 1 },
    { id: 'collateral', label: 'Tuần hoàn bàng hệ tĩnh mạch nông (không giãn tĩnh mạch)', pts: 1 },
    { id: 'prior_dvt', label: 'Tiền sử huyết khối tĩnh mạch sâu (DVT) đã xác định', pts: 1 },
    { id: 'alt_dx', label: 'Chẩn đoán khác có khả năng tương đương hoặc cao hơn DVT', pts: -2, isNeg: true }
  ];

  const PE_ITEMS = [
    { id: 'dvt_signs', label: 'Triệu chứng / dấu hiệu lâm sàng của DVT (sưng chân, ấn đau tĩnh mạch sâu)', pts: 3, danger: true },
    { id: 'pe_likely', label: 'PE là chẩn đoán có khả năng nhất (hoặc tương đương các chẩn đoán khác)', pts: 3, danger: true },
    { id: 'hr', label: 'Nhịp tim > 100 lần/phút', pts: 1.5 },
    { id: 'immob', label: 'Bất động ≥ 3 ngày hoặc phẫu thuật trong vòng 4 tuần qua', pts: 1.5 },
    { id: 'prior', label: 'Tiền sử DVT hoặc PE đã được chẩn đoán', pts: 1.5 },
    { id: 'hemoptysis', label: 'Ho ra máu', pts: 1 },
    { id: 'malignancy', label: 'Bệnh ác tính (đang điều trị, điều trị trong 6 tháng qua hoặc chăm sóc giảm nhẹ)', pts: 1 }
  ];

  function getDvtResult(score) {
    const twoTier = score >= 2
      ? { label: 'DVT có khả năng (Likely ≥ 2)', action: 'Chỉ định SIÊU ÂM DOPPLER TĨNH MẠCH NÉN ÉP chi dưới ngay. Nếu âm tính nhưng nghi ngờ cao → xét nghiệm D-dimer / siêu âm lặp lại sau 1 tuần.' }
      : { label: 'DVT ít khả năng (Unlikely < 2)', action: 'Xét nghiệm D-dimer độ nhạy cao: nếu âm tính → loại trừ DVT; nếu dương tính → chỉ định siêu âm Doppler tĩnh mạch chi dưới.' };

    let threeTier;
    if (score >= 3) threeTier = { tier: 'severe', risk: 'Cao (~53%)', label: 'Nguy cơ cao (≥ 3 điểm)' };
    else if (score >= 1) threeTier = { tier: 'mod', risk: 'Trung bình (~17%)', label: 'Nguy cơ trung bình (1–2 điểm)' };
    else threeTier = { tier: 'good', risk: 'Thấp (~5%)', label: 'Nguy cơ thấp (≤ 0 điểm)' };

    return { twoTier, threeTier };
  }

  function getPeResult(score) {
    const twoTier = score > 4
      ? { label: 'PE có khả năng (Likely > 4)', action: 'Chỉ định CHỤP CT ĐỘNG MẠCH PHỔI CÓ CẢN QUANG (CTPA) ngay (không trì hoãn chờ D-dimer nếu không chống chỉ định).' }
      : { label: 'PE ít khả năng (Unlikely ≤ 4)', action: 'Cân nhắc tiêu chuẩn PERC (nếu nguy cơ rất thấp) hoặc xét nghiệm D-dimer độ nhạy cao. D-dimer âm tính → loại trừ PE; dương tính → chụp CTPA.' };

    let threeTier;
    if (score > 6) threeTier = { tier: 'severe', risk: 'Cao (> 40%)', label: 'Nguy cơ cao (> 6 điểm)' };
    else if (score >= 2) threeTier = { tier: 'mod', risk: 'Trung bình (~16–20%)', label: 'Nguy cơ trung bình (2–6 điểm)' };
    else threeTier = { tier: 'good', risk: 'Thấp (~1–4%)', label: 'Nguy cơ thấp (< 2 điểm)' };

    return { twoTier, threeTier };
  }

  function mountWellsTool(container, ctx) {
    const ui = global.MedUI;
    const state = {
      mode: 'dvt', // 'dvt' | 'pe'
      dvt: new Set(),
      pe: new Set()
    };

    function calcScore(items, set) {
      return items.reduce((sum, it) => (set.has(it.id) ? sum + it.pts : sum), 0);
    }

    function fmtPts(p) {
      return p > 0 ? `+${p}` : `${p}`;
    }

    function render() {
      const mode = state.mode;
      const items = mode === 'dvt' ? DVT_ITEMS : PE_ITEMS;
      const curSet = state[mode];
      const score = calcScore(items, curSet);
      const res = mode === 'dvt' ? getDvtResult(score) : getPeResult(score);

      ctx.setLivePill(
        `<span style="color:${ui.tierColorVar(res.threeTier.tier)};">Wells ${mode.toUpperCase()}: ${score} điểm</span>` +
        `<span style="color:var(--text-muted);font-weight:500;">• ${res.threeTier.risk}</span>`
      );

      const pickedNames = items.filter((it) => curSet.has(it.id)).map((it) => `  + [${fmtPts(it.pts)}] ${it.label}`);
      const report = [
        `ĐÁNH GIÁ TIÊU CHUẨN WELLS — ${mode === 'dvt' ? 'HUYẾT KHỐI TĨNH MẠCH SÂU (DVT)' : 'THUYÊN TẮC ĐỘNG MẠCH PHỔI (PE)'}`,
        `- Tổng điểm: ${score} điểm`,
        `- Phân tầng 2 mức: ${res.twoTier.label}`,
        `- Phân tầng 3 mức: ${res.threeTier.label} — Xác suất ước tính: ${res.threeTier.risk}`,
        pickedNames.length ? `- Các tiêu chí ghi nhận:\n${pickedNames.join('\n')}` : '- Chưa có tiêu chí nào được đánh dấu.',
        `- Định hướng CĐHA: ${res.twoTier.action}`
      ].join('\n');

      container.innerHTML = `
        <div class="tool-subtabs" role="tablist">
          <button type="button" class="subtab-btn ${mode === 'dvt' ? 'active' : ''}" data-wmode="dvt">Wells DVT (Tĩnh mạch sâu)</button>
          <button type="button" class="subtab-btn ${mode === 'pe' ? 'active' : ''}" data-wmode="pe">Wells PE (Thuyên tắc phổi)</button>
        </div>

        <div class="tool-grid">
          <div class="tool-main-col">
            <section class="card">
              <div class="card-header">
                <h2 class="card-title">${mode === 'dvt' ? 'Tiêu chuẩn Wells đánh giá DVT chi dưới' : 'Tiêu chuẩn Wells đánh giá thuyên tắc động mạch phổi (PE)'}</h2>
                <button type="button" id="wellsResetBtn" class="btn btn-danger-soft btn-sm">Làm lại</button>
              </div>
              <div class="form-section">
                <div class="check-list">
                  ${items
                    .map((it) => {
                      const sel = curSet.has(it.id);
                      return `
                        <button type="button" class="check-item ${it.danger ? 'is-danger' : ''} ${sel ? 'is-selected' : ''}" data-wid="${it.id}">
                          <span class="check-item-left">
                            <span class="check-box">${sel ? '✓' : ''}</span>
                            <span class="check-text-title">${ui.esc(it.label)}</span>
                          </span>
                          <span class="pt-badge" style="${it.isNeg && !sel ? 'color:var(--score-good);' : ''}">${fmtPts(it.pts)}</span>
                        </button>`;
                    })
                    .join('')}
                </div>
              </div>
            </section>
          </div>

          <aside class="summary-column">
            ${ui.renderResultHero({
              title: `Điểm Wells ${mode.toUpperCase()}`,
              bigText: `${score} điểm`,
              subText: `${res.twoTier.label} — ${res.threeTier.label}`,
              tier: res.threeTier.tier,
              pillText: res.threeTier.risk,
              metrics: [
                { label: 'Phân tầng 2 mức', value: mode === 'dvt' ? (score >= 2 ? 'Likely (≥ 2)' : 'Unlikely (< 2)') : (score > 4 ? 'Likely (> 4)' : 'Unlikely (≤ 4)') },
                { label: 'Chỉ định CĐHA', value: mode === 'dvt' ? (score >= 2 ? 'Siêu âm Doppler' : 'D-dimer trước') : (score > 4 ? 'CTPA ngay' : 'PERC / D-dimer') }
              ]
            })}

            <section class="card">
              <div class="card-header"><h2 class="card-title">Lộ trình chẩn đoán hình ảnh khuyến cáo</h2></div>
              <div class="card-body">
                <p class="interp-body">${ui.esc(res.twoTier.action)}</p>
                <div class="clinical-alert">
                  <strong>Lưu ý lâm sàng:</strong> D-dimer có thể hiệu chỉnh theo tuổi ở bệnh nhân &gt; 50 tuổi (<code>Tuổi × 10 ng/mL</code> FEU) để tăng độ đặc hiệu và giảm chụp CTPA/siêu âm không cần thiết.
                </div>
              </div>
            </section>

            ${ui.renderReportCard({ idPrefix: 'wells', text: report })}
          </aside>
        </div>

        <section class="card reference-section">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-tab="refs" role="tab">Tài liệu tham khảo</button>
          </div>
          <div class="tab-panel active" data-panel="refs">
            <ol class="ref-list">
              <li>Wells PS, Anderson DR, Bormanis J, et al. Value of assessment of pretest probability of deep-vein thrombosis in clinical management. <em>The Lancet</em>. 1997;350:1795–1798 (cập nhật 2003).</li>
              <li>Wells PS, Anderson DR, Rodger M, et al. Derivation of a simple clinical model to categorize patients probability of pulmonary embolism. <em>Thromb Haemost</em>. 2000;83:416–420.</li>
              <li>ESC Guidelines on Acute Pulmonary Embolism (2019) &amp; AHA/ASH VTE Guidelines.</li>
            </ol>
          </div>
        </section>
      `;

      container.querySelectorAll('[data-wmode]').forEach((b) => {
        b.addEventListener('click', () => {
          state.mode = b.getAttribute('data-wmode');
          render();
        });
      });
      container.querySelectorAll('[data-wid]').forEach((b) => {
        b.addEventListener('click', () => {
          const id = b.getAttribute('data-wid');
          if (state[mode].has(id)) state[mode].delete(id);
          else state[mode].add(id);
          render();
        });
      });
      container.querySelector('#wellsResetBtn').addEventListener('click', () => {
        state[mode].clear();
        render();
        ctx.showToast(`Đã đặt lại Wells ${mode.toUpperCase()}`);
      });

      ui.bindReportCard(container, 'wells', ctx, `Đã sao chép kết quả Wells ${mode.toUpperCase()}`);
      ui.bindTabs(container);
    }

    render();
  }

  global.MedTools.register({
    id: 'wells',
    name: 'Tiêu chuẩn Wells (DVT & PE)',
    shortName: 'Wells (DVT / PE)',
    category: 'Chấn thương • Cấp cứu',
    description: 'Phân tầng nguy cơ huyết khối tĩnh mạch & thuyên tắc phổi',
    keywords: ['wells', 'dvt', 'pe', 'thuyen tac phoi', 'huyet khoi', 'ctpa', 'd-dimer'],
    status: 'ready',
    mount: mountWellsTool
  });
})(window);
