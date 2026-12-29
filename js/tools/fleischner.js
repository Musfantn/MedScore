/**
 * Fleischner Society 2017 — Quản lý nốt phổi phát hiện TÌNH CỜ trên CT (người lớn ≥ 35 tuổi, không suy giảm miễn dịch)
 */
(function (global) {
  'use strict';

  function getRecommendation(state) {
    const { type, count, risk, sizeMm, solidMm } = state;
    if (type === 'solid') {
      if (count === 'single') {
        if (sizeMm < 6) {
          return risk === 'low'
            ? { tier: 'good', short: 'Không cần theo dõi', detail: 'Không cần CT theo dõi thường quy.' }
            : { tier: 'good', short: 'Cân nhắc CT 12 tháng', detail: 'Tùy chọn chụp CT ở 12 tháng nếu hình thái nốt nghi ngờ (ví dụ thùy trên, bờ tua gai).' };
        }
        if (sizeMm <= 8) {
          return risk === 'low'
            ? { tier: 'mod', short: 'CT 6–12 tháng', detail: 'Chụp CT ở 6–12 tháng, sau đó cân nhắc CT ở 18–24 tháng.' }
            : { tier: 'large', short: 'CT 3–6 tháng', detail: 'Chụp CT ở 3–6 tháng, sau đó kiểm tra lại ở 18–24 tháng.' };
        }
        return { tier: 'severe', short: 'CT 3 tháng / PET / Sinh thiết', detail: 'Cân nhắc chụp CT sau 3 tháng, PET/CT hoặc sinh thiết mô tùy nguy cơ lâm sàng & hình thái.' };
      } else {
        // Multiple solid
        if (sizeMm < 6) {
          return risk === 'low'
            ? { tier: 'good', short: 'Không cần theo dõi', detail: 'Không cần theo dõi thường quy.' }
            : { tier: 'good', short: 'Cân nhắc CT 12 tháng', detail: 'Tùy chọn CT ở 12 tháng.' };
        }
        return risk === 'low'
          ? { tier: 'mod', short: 'CT 3–6 tháng', detail: 'Chụp CT ở 3–6 tháng; sau đó cân nhắc CT ở 18–24 tháng (theo dõi theo nốt nghi ngờ nhất).' }
          : { tier: 'large', short: 'CT 3–6 tháng', detail: 'Chụp CT ở 3–6 tháng; tiếp tục chụp CT ở 18–24 tháng (theo dõi theo nốt nghi ngờ nhất).' };
      }
    }

    if (type === 'ggn') {
      if (count === 'single') {
        if (sizeMm < 6) return { tier: 'good', short: 'Không cần theo dõi', detail: 'Nốt kính mờ đơn độc < 6 mm không cần theo dõi thường quy.' };
        return { tier: 'mod', short: 'CT 6–12 tháng → mỗi 2 năm/5n', detail: 'Chụp CT ở 6–12 tháng để xác nhận tồn tại. Nếu tồn tại: CT mỗi 2 năm cho đến đủ 5 năm.' };
      }
      if (sizeMm < 6) return { tier: 'mod', short: 'CT 3–6 tháng', detail: 'Chụp CT ở 3–6 tháng; nếu ổn định cân nhắc CT ở 2 năm và 4 năm.' };
      return { tier: 'large', short: 'CT 3–6 tháng', detail: 'Chụp CT ở 3–6 tháng; quản lý tiếp theo dựa vào nốt nghi ngờ nhất.' };
    }

    // Part-solid
    if (sizeMm < 6) return { tier: 'good', short: 'Không cần theo dõi', detail: 'Nốt bán đặc < 6 mm thường quá nhỏ để đặc trưng rõ — không cần theo dõi thường quy.' };
    if (solidMm >= 6) {
      return { tier: 'severe', short: 'Đánh giá khẩn (PET/CT, sinh thiết)', detail: 'Nốt bán đặc có thành phần đặc ≥ 6 mm dai dẳng có nguy cơ ác tính cao → cân nhắc PET/CT, sinh thiết hoặc cắt bỏ.' };
    }
    return { tier: 'large', short: 'CT 3–6 tháng → hằng năm/5n', detail: 'Chụp CT ở 3–6 tháng để xác nhận tồn tại. Nếu không đổi & thành phần đặc < 6 mm → chụp CT hằng năm trong 5 năm.' };
  }

  function mountFleischnerTool(container, ctx) {
    const ui = global.MedUI;
    const state = {
      type: 'solid',   // 'solid' | 'part-solid' | 'ggn'
      count: 'single', // 'single' | 'multiple'
      risk: 'low',     // 'low' | 'high'
      longMm: '7',
      shortMm: '7',
      solidMm: '4'
    };

    function getMean() {
      const l = ui.setSafeNum(state.longMm);
      const s = ui.setSafeNum(state.shortMm);
      return l > 0 && s > 0 ? Math.round(((l + s) / 2) * 10) / 10 : Math.round((l || s) * 10) / 10;
    }

    function render() {
      const mean = getMean();
      const solidMm = ui.setSafeNum(state.solidMm);
      const rec = getRecommendation({ ...state, sizeMm: mean, solidMm });

      ctx.setLivePill(`<span style="color:${ui.tierColorVar(rec.tier)};">Fleischner: ${rec.short}</span>`);

      const typeLbl = state.type === 'solid' ? 'Nốt đặc (Solid)' : state.type === 'part-solid' ? 'Nốt bán đặc (Part-solid)' : 'Nốt kính mờ thuần túy (GGN)';
      const report = [
        `KHUYẾN CÁO THEO DÕI NỐT PHỔI TÌNH CỜ — FLEISCHNER SOCIETY (2017)`,
        `- Đặc điểm: ${typeLbl} • ${state.count === 'single' ? 'Đơn độc' : 'Đa nốt (nốt lớn/nghi ngờ nhất)'} • ĐK trung bình: ${mean.toFixed(1)} mm${state.type === 'part-solid' ? ` (phần đặc: ${solidMm.toFixed(1)} mm)` : ''}`,
        `- Nhóm nguy cơ bệnh nhân: ${state.risk === 'low' ? 'Thấp' : 'Cao (hút thuốc nhiều, tuổi cao, tiền sử gia đình...)'}`,
        `- Khuyến cáo: ${rec.short} — ${rec.detail}`
      ].join('\n');

      container.innerHTML = `
        <div class="tool-grid">
          <div class="tool-main-col">
            <section class="card">
              <div class="card-header"><h2 class="card-title">Fleischner Society 2017 (Nốt phổi tình cờ trên CT)</h2></div>

              <div class="form-section">
                <div class="form-section-title">1. Loại nốt &amp; Số lượng</div>
                <div class="option-grid compact">
                  <button type="button" class="option-card ${state.type === 'solid' ? 'is-selected' : ''}" data-ftype="solid"><span class="option-card-title">Nốt đặc (Solid)</span></button>
                  <button type="button" class="option-card ${state.type === 'part-solid' ? 'is-selected' : ''}" data-ftype="part-solid"><span class="option-card-title">Bán đặc (Part-solid)</span></button>
                  <button type="button" class="option-card ${state.type === 'ggn' ? 'is-selected' : ''}" data-ftype="ggn"><span class="option-card-title">Kính mờ (GGN)</span></button>
                </div>
                <div style="margin-top:10px;" class="segmented">
                  <button type="button" data-fcnt="single" class="${state.count === 'single' ? 'active' : ''}">Nốt đơn độc (Single)</button>
                  <button type="button" data-fcnt="multiple" class="${state.count === 'multiple' ? 'active' : ''}">Đa nốt (Multiple)</button>
                </div>
              </div>

              <div class="form-section">
                <div class="form-section-title">2. Kích thước trung bình (mm)</div>
                <div class="num-input-grid">
                  <div class="num-field"><label for="flL">Trục dài</label><div class="num-field-wrap"><input id="flL" type="number" step="0.5" min="0" value="${ui.esc(state.longMm)}" /><span class="num-field-unit">mm</span></div></div>
                  <div class="num-field"><label for="flS">Trục ngắn</label><div class="num-field-wrap"><input id="flS" type="number" step="0.5" min="0" value="${ui.esc(state.shortMm)}" /><span class="num-field-unit">mm</span></div></div>
                  ${state.type === 'part-solid'
                    ? `<div class="num-field"><label for="flSol">Phần đặc</label><div class="num-field-wrap"><input id="flSol" type="number" step="0.5" min="0" value="${ui.esc(state.solidMm)}" /><span class="num-field-unit">mm</span></div></div>` : ''}
                </div>
                <div class="inline-calc-bar">
                  <span>Đường kính trung bình:</span>
                  <span class="inline-calc-val">${mean.toFixed(1)} mm</span>
                </div>
              </div>

              <div class="form-section">
                <div class="form-section-title">3. Mức nguy cơ lâm sàng của bệnh nhân</div>
                <div class="option-grid">
                  <button type="button" class="option-card ${state.risk === 'low' ? 'is-selected' : ''}" data-frisk="low"><span class="option-card-title">Nguy cơ THẤP</span><span class="option-card-sub">Không/ít hút thuốc, không yếu tố nguy cơ rõ.</span></button>
                  <button type="button" class="option-card ${state.risk === 'high' ? 'is-selected' : ''}" data-frisk="high"><span class="option-card-title">Nguy cơ CAO</span><span class="option-card-sub">Hút thuốc nhiều, tuổi cao, phơi nhiễm amiăng/radon, tiền sử gia đình K phổi...</span></button>
                </div>
              </div>
            </section>
          </div>

          <aside class="summary-column">
            ${ui.renderResultHero({
              title: 'Khuyến cáo Fleischner 2017',
              bigText: rec.short,
              subText: rec.detail,
              tier: rec.tier,
              pillText: `ĐK TB: ${mean.toFixed(1)} mm`
            })}
            <section class="card">
              <div class="card-body" style="padding:12px;">
                <div class="clinical-alert" style="margin-top:0;">
                  <strong>Phạm vi áp dụng:</strong> Chỉ dùng cho người lớn <strong>≥ 35 tuổi</strong>, miễn dịch bình thường, nốt <strong>phát hiện tình cờ</strong>. <strong>Không</strong> áp dụng cho tầm soát ung thư phổi (hãy dùng <em>Lung-RADS v2022</em>) hoặc bệnh nhân có tiền sử ung thư.
                </div>
              </div>
            </section>
            ${ui.renderReportCard({ idPrefix: 'fl', text: report })}
          </aside>
        </div>
      `;

      container.querySelectorAll('[data-ftype]').forEach((b) => b.addEventListener('click', () => { state.type = b.getAttribute('data-ftype'); render(); }));
      container.querySelectorAll('[data-fcnt]').forEach((b) => b.addEventListener('click', () => { state.count = b.getAttribute('data-fcnt'); render(); }));
      container.querySelectorAll('[data-frisk]').forEach((b) => b.addEventListener('click', () => { state.risk = b.getAttribute('data-frisk'); render(); }));
      ['#flL', '#flS', '#flSol'].forEach((sel) => {
        const el = container.querySelector(sel);
        if (el) {
          el.addEventListener('input', () => {
            if (sel === '#flL') state.longMm = el.value;
            if (sel === '#flS') state.shortMm = el.value;
            if (sel === '#flSol') state.solidMm = el.value;
            render();
            const rest = container.querySelector(sel);
            if (rest) rest.focus();
          });
        }
      });
      ui.bindReportCard(container, 'fl', ctx, 'Đã sao chép khuyến cáo Fleischner 2017');
    }

    render();
  }

  global.MedTools.register({
    id: 'fleischner',
    name: 'Fleischner Society 2017 (Nốt phổi tình cờ)',
    shortName: 'Fleischner 2017',
    category: 'CĐHA Lồng ngực',
    description: 'Lịch theo dõi nốt phổi tình cờ CT (không tầm soát)',
    modalities: ['CT'],
    keywords: ['fleischner', 'not phoi', 'tinh co', 'ct nguc', 'ggn', '2017'],
    status: 'ready',
    mount: mountFleischnerTool
  });
})(window);
