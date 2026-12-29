/**
 * Phân loại nang thận Bosniak phiên bản 2019 (CT / MRI)
 * Chuẩn định lượng: bề dày thành/vách (≤2, 3, ≥4 mm), số lượng vách (0, 1–3, ≥4), dày không đều (≤3mm bờ tù) & nốt ngấm thuốc.
 */
(function (global) {
  'use strict';

  const CLASS_META = {
    I: { title: 'Nang đơn giản (Simple cyst)', risk: '≈ 0% (Lành tính)', tier: 'good', mgmt: 'Không cần theo dõi hay điều trị thêm.' },
    II: { title: 'Nang phức tạp tối thiểu (Minimally complex)', risk: '≈ 0% (Lành tính)', tier: 'good', mgmt: 'Không cần theo dõi hay điều trị thêm.' },
    IIF: { title: 'Nang cần theo dõi (Follow-up)', risk: '~5% (Thấp)', tier: 'mod', mgmt: 'Theo dõi CT/MRI có tiêm thuốc ở 6 tháng, 12 tháng, sau đó mỗi năm trong 5 năm.' },
    III: { title: 'Nang không xác định (Indeterminate)', risk: '~50%', tier: 'large', mgmt: 'Hội chẩn Tiết niệu: cân nhắc phẫu thuật bảo tồn nephron / cắt bán phần hoặc theo dõi chủ động tùy thể trạng.' },
    IV: { title: 'Nang ác tính rõ (Clearly malignant)', risk: '~85% – 90%', tier: 'severe', mgmt: 'Hội chẩn Tiết niệu ưu tiên can thiệp phẫu thuật / triệt đốt.' }
  };

  function classifyBosniak2019(state) {
    if (state.nodule !== 'none') return 'IV';
    if (state.wallThick === 'ge4' || state.irregular) return 'III';
    if (state.wallThick === '3' || state.septaCount === 'ge4') return 'IIF';
    if (state.septaCount === '1to3' || state.calcification || state.atten === 'high70' || state.atten === 'portal21_30') {
      return 'II';
    }
    return 'I';
  }

  function mountBosniakTool(container, ctx) {
    const ui = global.MedUI;
    const state = {
      modality: 'CT',
      wallThick: 'le2',   // 'le2' | '3' | 'ge4'
      septaCount: '0',    // '0' | '1to3' | 'ge4'
      irregular: false,   // <= 3 mm obtuse-margin irregular thickening
      nodule: 'none',     // 'none' | 'obtuse_ge4' | 'acute_any'
      atten: 'simple',    // 'simple' (-9..20) | 'portal21_30' | 'high70'
      calcification: false,
      side: 'Phải',
      sizeMm: '32'
    };

    function render() {
      const cls = classifyBosniak2019(state);
      const meta = CLASS_META[cls];
      ctx.setLivePill(`<span style="color:${ui.tierColorVar(meta.tier)};">Bosniak ${cls}</span><span style="color:var(--text-muted);font-weight:500;">• v2019 (${state.modality})</span>`);

      const report = [
        `PHÂN LOẠI NANG THẬN THEO BOSNIAK (PHIÊN BẢN 2019 — ${state.modality})`,
        `- Vị trí: Thận ${state.side}${state.sizeMm ? `, kích thước ≈ ${state.sizeMm} mm` : ''}`,
        `- Thành / vách: ${state.wallThick === 'le2' ? 'Mỏng (≤ 2 mm)' : state.wallThick === '3' ? 'Dày tối thiểu (3 mm)' : 'Dày rõ (≥ 4 mm)'} • Số vách: ${state.septaCount === '0' ? 'Không vách' : state.septaCount === '1to3' ? '1–3 vách' : '≥ 4 vách'}${state.irregular ? ' • Dày không đều bờ tù (≤ 3 mm)' : ''}`,
        `- Nốt ngấm thuốc (convex protrusion): ${state.nodule === 'none' ? 'Không có' : state.nodule === 'obtuse_ge4' ? 'Có (≥ 4 mm, góc tù)' : 'Có (mọi kích thước, góc nhọn)'}`,
        `- Kết luận: Bosniak ${cls} — ${meta.title} (Nguy cơ ác tính: ${meta.risk})`,
        `- Khuyến cáo: ${meta.mgmt}`
      ].join('\n');

      container.innerHTML = `
        <div class="tool-grid">
          <div class="tool-main-col">
            <section class="card">
              <div class="card-header">
                <h2 class="card-title">Đánh giá nang thận — Bosniak v2019</h2>
                <div class="toolbar-group">
                  <div class="segmented">
                    <button type="button" data-bmod="CT" class="${state.modality === 'CT' ? 'active' : ''}">CT</button>
                    <button type="button" data-bmod="MRI" class="${state.modality === 'MRI' ? 'active' : ''}">MRI</button>
                  </div>
                  <div class="segmented">
                    <button type="button" data-bside="Phải" class="${state.side === 'Phải' ? 'active' : ''}">Phải</button>
                    <button type="button" data-bside="Trái" class="${state.side === 'Trái' ? 'active' : ''}">Trái</button>
                  </div>
                </div>
              </div>

              <div class="form-section">
                <div class="form-section-title">1. Bề dày thành hoặc vách ngấm thuốc (đo vuông góc)</div>
                <div class="option-grid compact">
                  <button type="button" class="option-card ${state.wallThick === 'le2' ? 'is-selected' : ''}" data-wt="le2"><span class="option-card-title">Mỏng ≤ 2 mm</span><span class="option-card-sub">I / II / IIF</span></button>
                  <button type="button" class="option-card ${state.wallThick === '3' ? 'is-selected' : ''}" data-wt="3"><span class="option-card-title">3 mm (tối thiểu)</span><span class="option-card-sub">Nâng tối thiểu IIF</span></button>
                  <button type="button" class="option-card ${state.wallThick === 'ge4' ? 'is-selected' : ''}" data-wt="ge4"><span class="option-card-title">Dày ≥ 4 mm</span><span class="option-card-sub">Nâng tối thiểu III</span></button>
                </div>
              </div>

              <div class="form-section">
                <div class="form-section-title">2. Số lượng vách (Septa)</div>
                <div class="option-grid compact">
                  <button type="button" class="option-card ${state.septaCount === '0' ? 'is-selected' : ''}" data-sc="0"><span class="option-card-title">Không vách (0)</span></button>
                  <button type="button" class="option-card ${state.septaCount === '1to3' ? 'is-selected' : ''}" data-sc="1to3"><span class="option-card-title">Ít vách (1–3)</span><span class="option-card-sub">Lành tính II</span></button>
                  <button type="button" class="option-card ${state.septaCount === 'ge4' ? 'is-selected' : ''}" data-sc="ge4"><span class="option-card-title">Nhiều vách (≥ 4)</span><span class="option-card-sub">Nâng tối thiểu IIF</span></button>
                </div>
              </div>

              <div class="form-section">
                <div class="form-section-title">3. Đậm độ / Tín hiệu dịch &amp; Vôi hóa</div>
                <div class="option-grid">
                  <button type="button" class="option-card ${state.atten === 'simple' ? 'is-selected' : ''}" data-att="simple"><span class="option-card-title">Dịch đơn giản (−9 đến 20 HU)</span><span class="option-card-sub">T2W tăng mạnh như dịch não tủy</span></button>
                  <button type="button" class="option-card ${state.atten === 'portal21_30' ? 'is-selected' : ''}" data-att="portal21_30"><span class="option-card-title">21–30 HU thì cửa</span><span class="option-card-sub">Đồng nhất → tối thiểu Class II</span></button>
                  <button type="button" class="option-card ${state.atten === 'high70' ? 'is-selected' : ''}" data-att="high70"><span class="option-card-title">Tăng đậm độ ≥ 70 HU không tiêm</span><span class="option-card-sub">Hoặc T1W tăng mạnh → Class II</span></button>
                </div>
                <div style="margin-top:8px;">
                  <button type="button" class="check-item ${state.calcification ? 'is-selected' : ''}" id="bkCalcBtn">
                    <span class="check-item-left"><span class="check-box">${state.calcification ? '✓' : ''}</span><span class="check-text-title">Có vôi hóa thành / vách (v2019: vôi hóa bất kỳ đều tối thiểu Class II)</span></span>
                    <span class="pt-badge">Class II</span>
                  </button>
                </div>
              </div>

              <div class="form-section">
                <div class="form-section-title">4. Bất thường lồi &amp; Nốt ngấm thuốc (tiêu chí Class III / IV)</div>
                <div class="check-list">
                  <button type="button" class="check-item is-danger ${state.irregular ? 'is-selected' : ''}" id="bkIrrBtn">
                    <span class="check-item-left"><span class="check-box">${state.irregular ? '✓' : ''}</span><span><div class="check-text-title">Dày thành/vách không đều (≤ 3 mm, bờ góc tù — obtuse margins)</div><div class="check-text-sub">Xếp tối thiểu Bosniak III</div></span></span>
                    <span class="pt-badge">→ III</span>
                  </button>
                </div>
                <div class="option-grid" style="margin-top:8px;">
                  <button type="button" class="option-card ${state.nodule === 'none' ? 'is-selected' : ''}" data-nod="none"><span class="option-card-title">Không có nốt ngấm thuốc</span></button>
                  <button type="button" class="option-card ${state.nodule === 'obtuse_ge4' ? 'is-selected' : ''}" data-nod="obtuse_ge4"><span class="option-card-title">Nốt ≥ 4 mm (góc tù)</span><span class="option-card-sub">Tự động Bosniak IV</span></button>
                  <button type="button" class="option-card ${state.nodule === 'acute_any' ? 'is-selected' : ''}" data-nod="acute_any"><span class="option-card-title">Nốt mọi kích thước (góc nhọn)</span><span class="option-card-sub">Tự động Bosniak IV</span></button>
                </div>
              </div>

              <div class="form-section">
                <div class="num-field" style="max-width:220px;">
                  <label for="bkSize">Kích thước nang (mm)</label>
                  <div class="num-field-wrap"><input id="bkSize" type="number" step="1" min="0" value="${ui.esc(state.sizeMm)}" /><span class="num-field-unit">mm</span></div>
                </div>
              </div>
            </section>
          </div>

          <aside class="summary-column">
            ${ui.renderResultHero({
              title: 'Kết luận Bosniak v2019',
              bigText: `Class ${cls}`,
              subText: `${meta.title} — ${meta.mgmt}`,
              tier: meta.tier,
              pillText: `Nguy cơ ác tính: ${meta.risk}`
            })}
            ${ui.renderReportCard({ idPrefix: 'bk', text: report })}
          </aside>
        </div>

        <section class="card reference-section">
          <div class="tabs-bar" role="tablist"><button type="button" class="tab-btn active" data-tab="refs" role="tab">Tài liệu tham khảo</button></div>
          <div class="tab-panel active" data-panel="refs">
            <ol class="ref-list">
              <li>Silverman SG, Pedrosa I, Ellis JH, et al. Bosniak Classification of Cystic Renal Masses, Version 2019: An Update Proposal and Needs Assessment. <em>Radiology</em>. 2019;292(2):475–488.</li>
              <li><strong>Định nghĩa nang thận:</strong> Khối dạng nang khi phần mô đặc ngấm thuốc chiếm <code>&lt; 25%</code> thể tích tổn thương.</li>
            </ol>
          </div>
        </section>
      `;

      container.querySelectorAll('[data-bmod]').forEach((b) => b.addEventListener('click', () => { state.modality = b.getAttribute('data-bmod'); render(); }));
      container.querySelectorAll('[data-bside]').forEach((b) => b.addEventListener('click', () => { state.side = b.getAttribute('data-bside'); render(); }));
      container.querySelectorAll('[data-wt]').forEach((b) => b.addEventListener('click', () => { state.wallThick = b.getAttribute('data-wt'); render(); }));
      container.querySelectorAll('[data-sc]').forEach((b) => b.addEventListener('click', () => { state.septaCount = b.getAttribute('data-sc'); render(); }));
      container.querySelectorAll('[data-att]').forEach((b) => b.addEventListener('click', () => { state.atten = b.getAttribute('data-att'); render(); }));
      container.querySelectorAll('[data-nod]').forEach((b) => b.addEventListener('click', () => { state.nodule = b.getAttribute('data-nod'); render(); }));
      container.querySelector('#bkCalcBtn').addEventListener('click', () => { state.calcification = !state.calcification; render(); });
      container.querySelector('#bkIrrBtn').addEventListener('click', () => { state.irregular = !state.irregular; render(); });
      const sz = container.querySelector('#bkSize');
      if (sz) sz.addEventListener('input', () => { state.sizeMm = sz.value; });
      ui.bindReportCard(container, 'bk', ctx, 'Đã sao chép kết quả Bosniak v2019');
      ui.bindTabs(container);
    }

    render();
  }

  global.MedTools.register({
    id: 'bosniak',
    name: 'Phân loại nang thận Bosniak v2019 (CT / MRI)',
    shortName: 'Bosniak v2019',
    category: 'CĐHA Bụng • Tiết niệu',
    description: 'Class I, II, IIF, III, IV theo định lượng mm & HU',
    modalities: ['CT', 'MRI'],
    keywords: ['bosniak', 'nang than', 'renal cyst', '2019', 'ct bung', 'mri than'],
    status: 'ready',
    mount: mountBosniakTool
  });
})(window);
