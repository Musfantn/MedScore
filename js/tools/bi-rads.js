/**
 * ACR BI-RADS (5th Edition) — Phân loại tổn thương tuyến vú trên Siêu âm, Nhũ ảnh (X-quang) & MRI
 */
(function (global) {
  'use strict';

  const CATEGORIES = [
    { key: '0', label: 'Chưa hoàn chỉnh (Incomplete)', risk: 'Chưa xác định', tier: 'neutral', mgmt: 'Cần bổ sung hình ảnh (siêu âm khu trú, chụp ép khu trú / phóng đại) và/hoặc so sánh phim cũ.' },
    { key: '1', label: 'Âm tính (Negative)', risk: '≈ 0%', tier: 'good', mgmt: 'Tầm soát định kỳ theo tuổi.' },
    { key: '2', label: 'Lành tính (Benign)', risk: '≈ 0%', tier: 'good', mgmt: 'Tầm soát định kỳ theo tuổi (nang đơn giản, u xơ tuyến vôi hóa thô, hạch trong vú điển hình...).' },
    { key: '3', label: 'Có khả năng lành tính (Probably benign)', risk: '> 0% – ≤ 2%', tier: 'mod', mgmt: 'Theo dõi ngắn hạn: lặp lại siêu âm / nhũ ảnh sau 6 tháng (thường theo dõi ổn định đến 24 tháng).' },
    { key: '4A', label: 'Nghi ngờ ác tính THẤP', risk: '> 2% – ≤ 10%', tier: 'large', mgmt: 'Chỉ định SINH THIẾT (Tissue diagnosis / Core biopsy).' },
    { key: '4B', label: 'Nghi ngờ ác tính TRUNG BÌNH', risk: '> 10% – ≤ 50%', tier: 'large', mgmt: 'Chỉ định SINH THIẾT và đối chiếu chặt chẽ giải phẫu bệnh – hình ảnh.' },
    { key: '4C', label: 'Nghi ngờ ác tính CAO', risk: '> 50% – < 95%', tier: 'severe', mgmt: 'Chỉ định SINH THIẾT khẩn; khả năng ác tính cao.' },
    { key: '5', label: 'Rất gợi ý ác tính (Highly suggestive)', risk: '≥ 95%', tier: 'severe', mgmt: 'Chỉ định SINH THIẾT xác nhận và lập kế hoạch điều trị ung thư vú.' },
    { key: '6', label: 'Ác tính đã sinh thiết xác nhận', risk: '100%', tier: 'severe', mgmt: 'Xử trí điều trị xác định (phẫu thuật, hóa trị tân bổ trợ, theo dõi đáp ứng điều trị).' }
  ];

  const DENSITY = [
    { key: 'A', label: 'Loại A — Hầu hết mô mỡ (< 25% mô tuyến)' },
    { key: 'B', label: 'Loại B — Rải rác mô tuyến (25–50%)' },
    { key: 'C', label: 'Loại C — Đặc không đồng nhất (51–75%, có thể che khuất tổn thương)' },
    { key: 'D', label: 'Loại D — Rất đặc (> 75%, giảm độ nhạy nhũ ảnh rõ)' }
  ];

  function mountBiRadsTool(container, ctx) {
    const ui = global.MedUI;
    const state = {
      modality: 'US', // 'US' | 'MG' | 'MRI'
      side: 'Phải',
      clock: '10h',
      distCm: '3',
      sizeMm: '14',
      density: 'B',
      cat: '3',
      shape: 'Bầu dục',
      orient: 'Song song',
      margin: 'Giới hạn rõ',
      calc: 'Không'
    };

    function render() {
      const catObj = CATEGORIES.find((c) => c.key === state.cat) || CATEGORIES[0];
      const modText = state.modality === 'US' ? 'Siêu âm tuyến vú' : state.modality === 'MG' ? 'Nhũ ảnh (Mammography)' : 'MRI tuyến vú';

      ctx.setLivePill(
        `<span style="color:${ui.tierColorVar(catObj.tier)};">BI-RADS ${catObj.key}</span>` +
        `<span style="color:var(--text-muted);font-weight:500;">• ${modText}</span>`
      );

      const report = [
        `ĐÁNH GIÁ TUYẾN VÚ THEO ACR BI-RADS (5th EDITION)`,
        `- Phương thức: ${modText}`,
        `- Mật độ mô tuyến (ACR): Loại ${state.density}`,
        `- Vị trí tổn thương: Vú ${state.side}, vị trí ${state.clock}${state.distCm ? `, cách núm vú ~${state.distCm} cm` : ''}${state.sizeMm ? `, kích thước ≈ ${state.sizeMm} mm` : ''}`,
        `- Đặc điểm mô tả: Hình ${state.shape} • Bờ ${state.margin}${state.modality === 'US' ? ` • Trục ${state.orient}` : ''}${state.modality === 'MG' ? ` • Vi vôi hóa: ${state.calc}` : ''}`,
        `- Kết luận: BI-RADS ${catObj.key} — ${catObj.label} (Nguy cơ ác tính: ${catObj.risk})`,
        `- Khuyến cáo: ${catObj.mgmt}`
      ].join('\n');

      container.innerHTML = `
        <div class="tool-grid">
          <div class="tool-main-col">
            <section class="card">
              <div class="card-header">
                <h2 class="card-title">Phân loại tổn thương tuyến vú — ACR BI-RADS (Ấn bản 5)</h2>
                <div class="segmented">
                  <button type="button" data-bmod="US" class="${state.modality === 'US' ? 'active' : ''}">Siêu âm (US)</button>
                  <button type="button" data-bmod="MG" class="${state.modality === 'MG' ? 'active' : ''}">Nhũ ảnh (X-Ray)</button>
                  <button type="button" data-bmod="MRI" class="${state.modality === 'MRI' ? 'active' : ''}">MRI vú</button>
                </div>
              </div>

              <div class="form-section">
                <div class="form-section-title">1. Vị trí, kích thước &amp; Mật độ mô vú</div>
                <div class="num-input-grid">
                  <div class="num-field">
                    <label>Bên vú</label>
                    <div class="segmented" style="height:36px;">
                      <button type="button" data-bside="Phải" class="${state.side === 'Phải' ? 'active' : ''}">Phải</button>
                      <button type="button" data-bside="Trái" class="${state.side === 'Trái' ? 'active' : ''}">Trái</button>
                    </div>
                  </div>
                  <div class="num-field">
                    <label for="brClock">Vị trí mặt đồng hồ</label>
                    <div class="num-field-wrap">
                      <select id="brClock" style="flex:1;border:none;background:var(--bg-input);padding:7px 8px;color:var(--text-primary);font-weight:700;outline:none;">
                        ${['1h','2h','3h','4h','5h','6h','7h','8h','9h','10h','11h','12h','Hậu quầng vú','Đuôi nách'].map((c) => `<option value="${c}" ${state.clock === c ? 'selected' : ''}>${c}</option>`).join('')}
                      </select>
                    </div>
                  </div>
                  <div class="num-field">
                    <label for="brDist">Cách núm vú</label>
                    <div class="num-field-wrap"><input id="brDist" type="number" step="0.5" min="0" value="${ui.esc(state.distCm)}" /><span class="num-field-unit">cm</span></div>
                  </div>
                  <div class="num-field">
                    <label for="brSize">Kích thước</label>
                    <div class="num-field-wrap"><input id="brSize" type="number" step="1" min="0" value="${ui.esc(state.sizeMm)}" /><span class="num-field-unit">mm</span></div>
                  </div>
                </div>
                <div style="margin-top:10px;">
                  <div class="form-hint" style="margin-bottom:6px;">Mật độ mô tuyến vú (ACR A–D):</div>
                  <div class="segmented">
                    ${DENSITY.map((d) => `<button type="button" data-bdens="${d.key}" class="${state.density === d.key ? 'active' : ''}" title="${ui.esc(d.label)}">Loại ${d.key}</button>`).join('')}
                  </div>
                </div>
              </div>

              <div class="form-section">
                <div class="form-section-title">2. Từ vựng hình thái học (Lexicon BI-RADS)</div>
                <div class="option-grid">
                  <div>
                    <div class="form-hint" style="margin-bottom:5px;">Hình dạng</div>
                    <div class="segmented">
                      ${['Bầu dục', 'Tròn', 'Không đều'].map((v) => `<button type="button" data-bshape="${v}" class="${state.shape === v ? 'active' : ''}">${v}</button>`).join('')}
                    </div>
                  </div>
                  <div>
                    <div class="form-hint" style="margin-bottom:5px;">Bờ tổn thương</div>
                    <div class="segmented" style="flex-wrap:wrap;">
                      ${['Giới hạn rõ', 'Đa cung nhỏ', 'Góc cạnh', 'Tua gai'].map((v) => `<button type="button" data-bmargin="${v}" class="${state.margin === v ? 'active' : ''}">${v}</button>`).join('')}
                    </div>
                  </div>
                  ${state.modality === 'US'
                    ? `<div>
                        <div class="form-hint" style="margin-bottom:5px;">Trục tổn thương (Siêu âm)</div>
                        <div class="segmented">
                          ${['Song song', 'Không song song'].map((v) => `<button type="button" data-borient="${v}" class="${state.orient === v ? 'active' : ''}">${v}</button>`).join('')}
                        </div>
                      </div>`
                    : ''}
                  ${state.modality === 'MG'
                    ? `<div>
                        <div class="form-hint" style="margin-bottom:5px;">Vi vôi hóa (Nhũ ảnh)</div>
                        <div class="segmented" style="flex-wrap:wrap;">
                          ${['Không', 'Lành tính', 'Đa hình thái', 'Phân nhánh'].map((v) => `<button type="button" data-bcalc="${v}" class="${state.calc === v ? 'active' : ''}">${v}</button>`).join('')}
                        </div>
                      </div>`
                    : ''}
                </div>
              </div>

              <div class="form-section">
                <div class="form-section-title">3. Chọn phân loại kết luận BI-RADS (0 – 6)</div>
                <div class="check-list">
                  ${CATEGORIES.map(
                    (c) => `
                    <button type="button" class="option-card ${state.cat === c.key ? 'is-selected' : ''}" data-bcat="${c.key}">
                      <span class="option-card-head">
                        <span class="option-card-title">BI-RADS ${c.key} — ${ui.esc(c.label)}</span>
                        <span class="pt-badge" style="color:${ui.tierColorVar(c.tier)};">${ui.esc(c.risk)}</span>
                      </span>
                      <span class="option-card-sub">${ui.esc(c.mgmt)}</span>
                    </button>`
                  ).join('')}
                </div>
              </div>
            </section>
          </div>

          <aside class="summary-column">
            ${ui.renderResultHero({
              title: `Kết luận ACR BI-RADS (${state.modality})`,
              bigText: `BI-RADS ${catObj.key}`,
              subText: `${catObj.label} — ${catObj.mgmt}`,
              tier: catObj.tier,
              pillText: `Nguy cơ ác tính: ${catObj.risk}`,
              metrics: [
                { label: 'Mật độ mô vú', value: `Loại ${state.density}` },
                { label: 'Vị trí', value: `${state.side} • ${state.clock}` }
              ]
            })}
            ${ui.renderReportCard({ idPrefix: 'br', text: report })}
          </aside>
        </div>

        <section class="card reference-section">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-tab="refs" role="tab">Tài liệu tham khảo</button>
          </div>
          <div class="tab-panel active" data-panel="refs">
            <ol class="ref-list">
              <li>D'Orsi CJ, Sickles EA, Mendelson EB, Morris EA, et al. <em>ACR BI-RADS Atlas, Breast Imaging Reporting and Data System</em>. 5th ed. Reston, VA: American College of Radiology; 2013.</li>
            </ol>
          </div>
        </section>
      `;

      container.querySelectorAll('[data-bmod]').forEach((b) => b.addEventListener('click', () => { state.modality = b.getAttribute('data-bmod'); render(); }));
      container.querySelectorAll('[data-bside]').forEach((b) => b.addEventListener('click', () => { state.side = b.getAttribute('data-bside'); render(); }));
      container.querySelectorAll('[data-bdens]').forEach((b) => b.addEventListener('click', () => { state.density = b.getAttribute('data-bdens'); render(); }));
      container.querySelectorAll('[data-bshape]').forEach((b) => b.addEventListener('click', () => { state.shape = b.getAttribute('data-bshape'); render(); }));
      container.querySelectorAll('[data-bmargin]').forEach((b) => b.addEventListener('click', () => { state.margin = b.getAttribute('data-bmargin'); render(); }));
      container.querySelectorAll('[data-borient]').forEach((b) => b.addEventListener('click', () => { state.orient = b.getAttribute('data-borient'); render(); }));
      container.querySelectorAll('[data-bcalc]').forEach((b) => b.addEventListener('click', () => { state.calc = b.getAttribute('data-bcalc'); render(); }));
      container.querySelectorAll('[data-bcat]').forEach((b) => b.addEventListener('click', () => { state.cat = b.getAttribute('data-bcat'); render(); }));
      const clk = container.querySelector('#brClock');
      if (clk) clk.addEventListener('change', () => { state.clock = clk.value; render(); });
      const dist = container.querySelector('#brDist');
      if (dist) dist.addEventListener('input', () => { state.distCm = dist.value; });
      const sz = container.querySelector('#brSize');
      if (sz) sz.addEventListener('input', () => { state.sizeMm = sz.value; });

      ui.bindReportCard(container, 'br', ctx, 'Đã sao chép kết quả ACR BI-RADS');
      ui.bindTabs(container);
    }

    render();
  }

  global.MedTools.register({
    id: 'bi-rads',
    name: 'ACR BI-RADS Ấn bản 5 (Tuyến vú)',
    shortName: 'ACR BI-RADS (Vú)',
    category: 'Hệ thống RADS (ACR)',
    description: 'Siêu âm, Nhũ ảnh X-quang & MRI • Phân loại 0–6',
    modalities: ['US', 'X-Ray', 'MRI'],
    keywords: ['bi-rads', 'birads', 'tuyen vu', 'breast', 'nhu anh', 'sieu am vu', 'mri vu'],
    status: 'ready',
    mount: mountBiRadsTool
  });
})(window);
