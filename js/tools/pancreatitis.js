/**
 * Phân loại Viêm tụy cấp trên CT: Balthazar CTSI (1990), Modified CTSI (Mortele 2004) & Revised Atlanta (2012)
 */
(function (global) {
  'use strict';

  const BALTHAZAR_GRADES = [
    { key: 'A', label: 'Độ A', desc: 'Tụy bình thường trên CT', ctsi: 0, mctsi: 0 },
    { key: 'B', label: 'Độ B', desc: 'Tụy to khu trú hoặc lan tỏa (biến đổi hình dạng, đậm độ nhu mô)', ctsi: 1, mctsi: 2 },
    { key: 'C', label: 'Độ C', desc: 'Bất thường nội tại tụy kèm thâm nhiễm mỡ quanh tụy', ctsi: 2, mctsi: 2 },
    { key: 'D', label: 'Độ D', desc: 'Một (01) ổ tụ dịch quanh tụy bờ không rõ', ctsi: 3, mctsi: 4 },
    { key: 'E', label: 'Độ E', desc: '≥ 2 ổ tụ dịch quanh tụy hoặc có khí trong/cạnh tụy', ctsi: 4, mctsi: 4 }
  ];

  const NECROSIS_OPTIONS = [
    { key: 'none', label: 'Không hoại tử (0%)', ctsi: 0, mctsi: 0 },
    { key: 'le30', label: 'Hoại tử ≤ 30% nhu mô', ctsi: 2, mctsi: 2 },
    { key: '30to50', label: 'Hoại tử > 30% – 50% nhu mô', ctsi: 4, mctsi: 4 },
    { key: 'gt50', label: 'Hoại tử > 50% nhu mô', ctsi: 6, mctsi: 4 }
  ];

  const EXTRAPANCREATIC_ITEMS = [
    { id: 'pleural', label: 'Tràn dịch màng phổi' },
    { id: 'ascites', label: 'Dịch ổ bụng (Ascites)' },
    { id: 'vascular', label: 'Biến chứng mạch máu (huyết khối tĩnh mạch lách/cửa, giả phình động mạch)' },
    { id: 'gi', label: 'Tổn thương ống tiêu hóa / nhu mô lân cận (dày thành tá tràng, đại tràng...)' }
  ];

  function getCtsiSeverity(score) {
    if (score >= 7) return { label: 'Nặng (7–10)', tier: 'severe', mort: 'Tử vong ~17%, biến chứng ~92%' };
    if (score >= 4) return { label: 'Trung bình (4–6)', tier: 'mod', mort: 'Tử vong ~6%, biến chứng ~35%' };
    return { label: 'Nhẹ (0–3)', tier: 'good', mort: 'Tử vong ~3%, biến chứng ~8%' };
  }

  function getMctsiSeverity(score) {
    if (score >= 8) return { label: 'Nặng (8–10)', tier: 'severe' };
    if (score >= 4) return { label: 'Trung bình (4–6)', tier: 'mod' };
    return { label: 'Nhẹ (0–2)', tier: 'good' };
  }

  function getAtlantaCollection(onset, necrosisKey) {
    const isNecrotic = necrosisKey !== 'none';
    if (!isNecrotic) {
      if (onset === 'lt4w') {
        return {
          code: 'APFC',
          name: 'Ổ tụ dịch quanh tụy cấp (APFC)',
          desc: 'Xảy ra < 4 tuần trong viêm tụy phù nề mô kẽ. Đậm độ dịch đồng nhất, KHÔNG có vách/vỏ rõ, KHÔNG có thành phần hoại tử. Phần lớn tự hấp thu.'
        };
      }
      return {
        code: 'Pseudocyst',
        name: 'Nang giả tụy (Pancreatic Pseudocyst)',
        desc: 'Tồn tại ≥ 4 tuần trong viêm tụy phù nề mô kẽ. Dịch đồng nhất, CÓ vách viêm rõ nét bao bọc, KHÔNG chứa mảnh hoại tử đặc.'
      };
    }
    if (onset === 'lt4w') {
      return {
        code: 'ANC',
        name: 'Ổ hoại tử cấp (ANC)',
        desc: 'Xảy ra < 4 tuần trong viêm tụy hoại tử. Chứa hỗn hợp dịch và mô hoại tử đặc (nhu mô tụy hoặc mỡ quanh tụy), CHƯA có vách rõ.'
      };
    }
    return {
      code: 'WON',
      name: 'Hoại tử tạo vách (WON — Walled-Off Necrosis)',
      desc: 'Tồn tại ≥ 4 tuần trong viêm tụy hoại tử. Có vách viêm bao bọc hoàn chỉnh, bên trong chứa dịch + mảnh hoại tử không đồng nhất.'
    };
  }

  function mountPancreatitisTool(container, ctx) {
    const ui = global.MedUI;
    const state = {
      grade: 'A',
      necrosis: 'none',
      extra: new Set(),
      onset: 'lt4w' // 'lt4w' | 'ge4w'
    };

    function render() {
      const gObj = BALTHAZAR_GRADES.find((g) => g.key === state.grade);
      const nObj = NECROSIS_OPTIONS.find((n) => n.key === state.necrosis);
      const extraPts = state.extra.size > 0 ? 2 : 0;

      const ctsi = gObj.ctsi + nObj.ctsi;
      const mctsi = gObj.mctsi + nObj.mctsi + extraPts;
      const ctsiSev = getCtsiSeverity(ctsi);
      const mctsiSev = getMctsiSeverity(mctsi);
      const hasCollection = state.grade === 'D' || state.grade === 'E' || state.necrosis !== 'none';
      const atlanta = hasCollection ? getAtlantaCollection(state.onset, state.necrosis) : null;

      ctx.setLivePill(
        `<span style="color:${ui.tierColorVar(ctsiSev.tier)};">CTSI: ${ctsi}/10</span>` +
        `<span style="color:var(--text-muted);font-weight:500;">•</span>` +
        `<span style="color:${ui.tierColorVar(mctsiSev.tier)};">mCTSI: ${mctsi}/10</span>`
      );

      const extraLabels = EXTRAPANCREATIC_ITEMS.filter((i) => state.extra.has(i.id)).map((i) => i.label);
      const report = [
        `ĐÁNH GIÁ VIÊM TỤY CẤP TRÊN CT CÓ TIÊM THUỐC CẢN QUANG`,
        `- Phân độ Balthazar: ${gObj.label} (${gObj.desc})`,
        `- Mức độ hoại tử nhu mô tụy: ${nObj.label}`,
        `- Chỉ số CTSI (Balthazar 1990): ${ctsi}/10 điểm — ${ctsiSev.label}`,
        `- Chỉ số mCTSI (Mortele 2004): ${mctsi}/10 điểm — ${mctsiSev.label}`,
        `- Biến chứng ngoài tụy: ${extraLabels.length ? extraLabels.join('; ') + ' (+2 điểm mCTSI)' : 'Không (0 điểm)'}`,
        atlanta ? `- Phân loại ổ dịch (Atlanta sửa đổi 2012, ${state.onset === 'lt4w' ? '< 4 tuần' : '≥ 4 tuần'}): ${atlanta.name} (${atlanta.code}).` : '- Phân loại Atlanta sửa đổi 2012: Chưa ghi nhận ổ tụ dịch / hoại tử khu trú.'
      ].join('\n');

      container.innerHTML = `
        <div class="tool-grid">
          <div class="tool-main-col">
            <section class="card">
              <div class="card-header">
                <h2 class="card-title">Đánh giá đồng thời Balthazar CTSI, mCTSI &amp; Atlanta 2012</h2>
                <button type="button" id="pancResetBtn" class="btn btn-danger-soft btn-sm">Làm lại</button>
              </div>

              <div class="form-section">
                <div class="form-section-title">1. Phân độ viêm tụy Balthazar (A – E)</div>
                <div class="check-list">
                  ${BALTHAZAR_GRADES.map(
                    (g) => `
                    <button type="button" class="option-card ${state.grade === g.key ? 'is-selected' : ''}" data-bgrade="${g.key}">
                      <span class="option-card-head">
                        <span class="option-card-title">${g.label} — ${ui.esc(g.desc)}</span>
                        <span class="pt-badge">CTSI ${g.ctsi} • mCTSI ${g.mctsi}</span>
                      </span>
                    </button>`
                  ).join('')}
                </div>
              </div>

              <div class="form-section">
                <div class="form-section-title">2. Tỷ lệ hoại tử nhu mô tụy (đánh giá tốt nhất ở thì tĩnh mạch cửa)</div>
                <div class="option-grid">
                  ${NECROSIS_OPTIONS.map(
                    (n) => `
                    <button type="button" class="option-card ${state.necrosis === n.key ? 'is-selected' : ''}" data-nec="${n.key}">
                      <span class="option-card-head">
                        <span class="option-card-title">${ui.esc(n.label)}</span>
                      </span>
                      <span class="option-card-sub">CTSI +${n.ctsi} • mCTSI +${n.mctsi}</span>
                    </button>`
                  ).join('')}
                </div>
              </div>

              <div class="form-section">
                <div class="form-section-title">
                  <span>3. Biến chứng ngoài tụy (tính cho mCTSI Mortele 2004)</span>
                  <span class="pt-badge" style="color:${extraPts ? 'var(--score-severe)' : 'var(--text-muted)'};">${extraPts ? '+2 điểm' : '0 điểm'}</span>
                </div>
                <p class="form-hint">Chỉ cộng tối đa <strong>+2 điểm</strong> vào mCTSI nếu có một hoặc nhiều dấu hiệu dưới đây.</p>
                <div class="check-list">
                  ${EXTRAPANCREATIC_ITEMS.map((it) => {
                    const sel = state.extra.has(it.id);
                    return `
                      <button type="button" class="check-item ${sel ? 'is-selected' : ''}" data-extra="${it.id}">
                        <span class="check-item-left">
                          <span class="check-box">${sel ? '✓' : ''}</span>
                          <span class="check-text-title">${ui.esc(it.label)}</span>
                        </span>
                      </button>`;
                  }).join('')}
                </div>
              </div>

              <div class="form-section">
                <div class="form-section-title">4. Thời gian từ lúc khởi phát (Phân loại Atlanta sửa đổi 2012)</div>
                <div class="segmented">
                  <button type="button" data-onset="lt4w" class="${state.onset === 'lt4w' ? 'active' : ''}">&lt; 4 tuần</button>
                  <button type="button" data-onset="ge4w" class="${state.onset === 'ge4w' ? 'active' : ''}">≥ 4 tuần</button>
                </div>
              </div>
            </section>
          </div>

          <aside class="summary-column">
            <div class="dual-score-grid">
              ${ui.renderResultHero({
                title: 'Balthazar CTSI',
                bigText: `${ctsi}/10`,
                subText: ctsiSev.label,
                tier: ctsiSev.tier
              })}
              ${ui.renderResultHero({
                title: 'Modified CTSI',
                bigText: `${mctsi}/10`,
                subText: mctsiSev.label,
                tier: mctsiSev.tier
              })}
            </div>

            <section class="card">
              <div class="card-header"><h2 class="card-title">Phân loại ổ dịch (Revised Atlanta 2012)</h2></div>
              <div class="card-body">
                ${atlanta
                  ? `<div style="font-size:15px;font-weight:800;color:var(--accent);margin-bottom:4px;">${ui.esc(atlanta.name)} (${atlanta.code})</div>
                     <p class="interp-body">${ui.esc(atlanta.desc)}</p>`
                  : `<p class="interp-body">Chưa có ổ tụ dịch (độ D/E) hoặc hoại tử nhu mô — hiện phù hợp viêm tụy cấp thể phù nề chưa biến chứng khu trú.</p>`}
                <div class="clinical-alert">
                  <strong>Thời điểm vàng chụp CT:</strong> Nên chụp CT có tiêm thuốc cản quang sau khởi phát <strong>48 – 72 giờ</strong> để đánh giá chính xác mức độ hoại tử nhu mô (chụp quá sớm &lt; 24h có thể bỏ sót hoại tử).
                </div>
              </div>
            </section>

            ${ui.renderReportCard({ idPrefix: 'panc', text: report })}
          </aside>
        </div>

        <section class="card reference-section">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-tab="refs" role="tab">Tài liệu tham khảo</button>
          </div>
          <div class="tab-panel active" data-panel="refs">
            <ol class="ref-list">
              <li>Balthazar EJ, Robinson DL, Megibow AJ, Ranson JH. Acute pancreatitis: value of CT in establishing prognosis. <em>Radiology</em>. 1990;174(2):331–336.</li>
              <li>Mortele KJ, Wiesner W, Intriere L, et al. A modified CT severity index for evaluating acute pancreatitis. <em>AJR</em>. 2004;183(5):1261–1265.</li>
              <li>Banks PA, Bollen TL, Dervenis C, et al. Classification of acute pancreatitis—2012: revision of the Atlanta classification. <em>Gut</em>. 2013;62:102–111.</li>
            </ol>
          </div>
        </section>
      `;

      container.querySelectorAll('[data-bgrade]').forEach((b) => {
        b.addEventListener('click', () => { state.grade = b.getAttribute('data-bgrade'); render(); });
      });
      container.querySelectorAll('[data-nec]').forEach((b) => {
        b.addEventListener('click', () => { state.necrosis = b.getAttribute('data-nec'); render(); });
      });
      container.querySelectorAll('[data-extra]').forEach((b) => {
        b.addEventListener('click', () => {
          const id = b.getAttribute('data-extra');
          if (state.extra.has(id)) state.extra.delete(id);
          else state.extra.add(id);
          render();
        });
      });
      container.querySelectorAll('[data-onset]').forEach((b) => {
        b.addEventListener('click', () => { state.onset = b.getAttribute('data-onset'); render(); });
      });
      container.querySelector('#pancResetBtn').addEventListener('click', () => {
        state.grade = 'A';
        state.necrosis = 'none';
        state.extra.clear();
        state.onset = 'lt4w';
        render();
        ctx.showToast('Đã đặt lại phân loại viêm tụy cấp');
      });

      ui.bindReportCard(container, 'panc', ctx, 'Đã sao chép kết quả viêm tụy cấp');
      ui.bindTabs(container);
    }

    render();
  }

  global.MedTools.register({
    id: 'pancreatitis',
    name: 'Phân loại Viêm tụy cấp (CTSI / mCTSI / Atlanta)',
    shortName: 'Viêm tụy cấp (CTSI)',
    category: 'Chấn thương • Cấp cứu',
    description: 'Balthazar CTSI, Modified CTSI 2004 & Atlanta 2012',
    keywords: ['viem tuy', 'balthazar', 'ctsi', 'mctsi', 'atlanta', 'apfc', 'anc', 'won', 'hoai tu tuy'],
    status: 'ready',
    mount: mountPancreatitisTool
  });
})(window);
