/**
 * Phân loại Viêm túi thừa đại tràng theo Modified Hinchey (Wasvary 1999 / Kaiser 2005 — CT)
 */
(function (global) {
  'use strict';

  const STAGES = [
    { key: '0', label: 'Độ 0', title: 'Viêm túi thừa nhẹ không biến chứng', tier: 'good', ct: 'Túi thừa đại tràng kèm dày thành nhẹ; hầu như không thâm nhiễm mỡ quanh đại tràng.', mgmt: 'Điều trị nội khoa bảo tồn (có thể ngoại trú ở bệnh nhân chọn lọc).' },
    { key: 'Ia', label: 'Độ Ia', title: 'Viêm khu trú / Phlegmon quanh đại tràng', tier: 'good', ct: 'Dày thành đại tràng kèm thâm nhiễm mỡ / khối viêm (phlegmon) khu trú cạnh đại tràng; CHƯA có áp-xe rõ.', mgmt: 'Điều trị nội khoa bảo tồn (chế độ ăn lỏng, kháng sinh tùy nguy cơ).' },
    { key: 'Ib', label: 'Độ Ib', title: 'Áp-xe khu trú quanh đại tràng / mạc treo', tier: 'mod', ct: 'Có ổ áp-xe khu trú sát đoạn đại tràng viêm hoặc trong mạc treo đại tràng.', mgmtBase: 'Tùy kích thước áp-xe: nhỏ (< 3–4 cm) có thể kháng sinh đơn thuần; lớn (≥ 3–5 cm) cân nhắc dẫn lưu qua da dưới hướng dẫn CT.' },
    { key: 'II', label: 'Độ II', title: 'Áp-xe xa (tiểu khung / sau phúc mạc)', tier: 'large', ct: 'Ổ áp-xe lớn hoặc nằm xa (trong tiểu khung, ổ bụng xa, khoang sau phúc mạc).', mgmtBase: 'Kháng sinh đường tĩnh mạch + ưu tiên dẫn lưu qua da dưới hướng dẫn CT nếu ổ ≥ 3–5 cm và tiếp cận an toàn.' },
    { key: 'III', label: 'Độ III', title: 'Viêm phúc mạc mủ toàn thể', tier: 'severe', ct: 'Dịch tự do ổ bụng, bóng khí tự do (pneumoperitoneum) & dày phúc mạc lan tỏa (không có phân tự do).', mgmt: 'CẤP CỨU NGOẠI KHOA — phẫu thuật khẩn (rửa ổ bụng / cắt đoạn đại tràng).' },
    { key: 'IV', label: 'Độ IV', title: 'Viêm phúc mạc phân toàn thể', tier: 'severe', ct: 'Thủng tự do túi thừa: khí tự do rộng, dịch và vật chất đậm độ không đồng nhất nghi phân trong ổ bụng.', mgmt: 'CẤP CỨU NGOẠI KHOA TỐI KHẨN — phẫu thuật (Hartmann hoặc cắt nối chọn lọc).' }
  ];

  function mountHincheyTool(container, ctx) {
    const ui = global.MedUI;
    const state = {
      stage: 'Ia',
      abscessCm: ''
    };

    function render() {
      const sObj = STAGES.find((s) => s.key === state.stage) || STAGES[0];
      const absCm = ui.setSafeNum(state.abscessCm);
      const isAbscessStage = sObj.key === 'Ib' || sObj.key === 'II';
      let mgmt = sObj.mgmt || sObj.mgmtBase;
      if (isAbscessStage && absCm > 0) {
        mgmt = absCm >= 4
          ? `Áp-xe ${absCm.toFixed(1)} cm (≥ 4 cm): Kháng sinh TM + KHUYẾN CÁO dẫn lưu qua da dưới hướng dẫn CT.`
          : `Áp-xe ${absCm.toFixed(1)} cm (< 4 cm): Cân nhắc điều trị kháng sinh TM bảo tồn & theo dõi sát.`;
      }

      ctx.setLivePill(`<span style="color:${ui.tierColorVar(sObj.tier)};">Hinchey ${sObj.key}</span><span style="color:var(--text-muted);font-weight:500;">• Viêm túi thừa</span>`);

      const report = [
        `PHÂN LOẠI VIÊM TÚI THỪA ĐẠI TRÀNG — MODIFIED HINCHEY (WASVARY / KAISER)`,
        `- Kết luận: Độ ${sObj.key} — ${sObj.title}`,
        isAbscessStage && absCm > 0 ? `- Đường kính ổ áp-xe lớn nhất: ${absCm.toFixed(1)} cm` : '',
        `- Đặc điểm CT: ${sObj.ct}`,
        `- Hướng xử trí tham khảo: ${mgmt}`
      ].filter(Boolean).join('\n');

      container.innerHTML = `
        <div class="tool-grid">
          <div class="tool-main-col">
            <section class="card">
              <div class="card-header"><h2 class="card-title">Modified Hinchey (Wasvary 1999 / Kaiser 2005 — CT)</h2></div>
              <div class="form-section">
                <div class="check-list">
                  ${STAGES.map(
                    (s) => `
                    <button type="button" class="option-card ${state.stage === s.key ? 'is-selected' : ''}" data-hin="${s.key}">
                      <span class="option-card-head">
                        <span class="option-card-title">${s.label} — ${ui.esc(s.title)}</span>
                        <span class="pt-badge" style="color:${ui.tierColorVar(s.tier)};">${s.key}</span>
                      </span>
                      <span class="option-card-sub">${ui.esc(s.ct)}</span>
                    </button>`
                  ).join('')}
                </div>
              </div>
              ${isAbscessStage
                ? `<div class="form-section">
                    <div class="form-section-title">Đường kính ổ áp-xe lớn nhất (đánh giá chỉ định dẫn lưu CT)</div>
                    <div class="num-field" style="max-width:240px;">
                      <label for="hinCm">Kích thước áp-xe</label>
                      <div class="num-field-wrap"><input id="hinCm" type="number" step="0.1" min="0" placeholder="Ví dụ: 4.5" value="${ui.esc(state.abscessCm)}" /><span class="num-field-unit">cm</span></div>
                    </div>
                  </div>` : ''}
            </section>
          </div>

          <aside class="summary-column">
            ${ui.renderResultHero({
              title: 'Modified Hinchey (CT)',
              bigText: `Độ ${sObj.key}`,
              subText: `${sObj.title} — ${mgmt}`,
              tier: sObj.tier
            })}
            ${ui.renderReportCard({ idPrefix: 'hin', text: report })}
          </aside>
        </div>

        <section class="card reference-section">
          <div class="tabs-bar" role="tablist"><button type="button" class="tab-btn active" data-tab="refs" role="tab">Tài liệu tham khảo</button></div>
          <div class="tab-panel active" data-panel="refs">
            <ol class="ref-list">
              <li>Wasvary H, Turfah F, Kadro O, Beauregard W. Same hospitalization resection for acute diverticulitis. <em>Am Surg</em>. 1999;65(7):632–635.</li>
              <li>Kaiser AM, Jiang JK, Lake JP, et al. The management of complicated diverticulitis and the role of computed tomography. <em>Am J Gastroenterol</em>. 2005;100(4):910–917.</li>
            </ol>
          </div>
        </section>
      `;

      container.querySelectorAll('[data-hin]').forEach((b) => b.addEventListener('click', () => { state.stage = b.getAttribute('data-hin'); render(); }));
      const cmEl = container.querySelector('#hinCm');
      if (cmEl) cmEl.addEventListener('input', () => { state.abscessCm = cmEl.value; });
      ui.bindReportCard(container, 'hin', ctx, 'Đã sao chép kết quả Modified Hinchey');
      ui.bindTabs(container);
    }

    render();
  }

  global.MedTools.register({
    id: 'hinchey',
    name: 'Phân loại viêm túi thừa Modified Hinchey (CT)',
    shortName: 'Modified Hinchey',
    category: 'CĐHA Bụng • Tiết niệu',
    description: 'Độ 0, Ia, Ib, II, III, IV & ngưỡng dẫn lưu áp-xe',
    modalities: ['CT'],
    keywords: ['hinchey', 'tui thua', 'diverticulitis', 'ap xe', 'thung dai trang', 'ct bung'],
    status: 'ready',
    mount: mountHincheyTool
  });
})(window);
