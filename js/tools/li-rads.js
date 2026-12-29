/**
 * ACR CT/MRI LI-RADS v2018 — Đánh giá tổn thương gan ở bệnh nhân nguy cơ cao HCC
 */
(function (global) {
  'use strict';

  const DIRECT_CATS = {
    'LR-NC': { title: 'Không thể phân loại (Non-categorizable)', tier: 'neutral', desc: 'Hình ảnh thiếu thì hoặc mờ nhiễu không thể đánh giá.' },
    'LR-1': { title: 'Chắc chắn lành tính (Definitely benign)', tier: 'good', desc: 'Nang đơn giản, u máu điển hình, rối loạn tưới máu khu trú lành tính...' },
    'LR-2': { title: 'Có khả năng lành tính (Probably benign)', tier: 'good', desc: 'Nốt tái tạo điển hình hoặc tổn thương rất giống LR-1.' },
    'LR-TIV': { title: 'Huyết khối u trong tĩnh mạch (Tumor in Vein)', tier: 'severe', desc: 'Mô mềm ngấm thuốc rõ bên trong lòng tĩnh mạch cửa hoặc tĩnh mạch gan.' },
    'LR-M': { title: 'Có khả năng / chắc chắn ác tính (không đặc hiệu HCC)', tier: 'severe', desc: 'Ngấm viền thì động mạch (rim APHE), hình bia (targetoid), rửa thuốc ngoại vi... nghĩ tới iCCA / di căn.' }
  };

  const CORE_META = {
    'LR-3': { title: 'Xác suất HCC trung bình (Intermediate probability)', tier: 'mod', mgmt: 'Theo dõi hình ảnh học CT/MRI lặp lại sau 3–6 tháng hoặc hội chẩn đa chuyên khoa.' },
    'LR-4': { title: 'Có khả năng HCC (Probably HCC)', tier: 'large', mgmt: 'Hội chẩn đa chuyên khoa gan mật: có thể cân nhắc sinh thiết hoặc theo dõi sát trong ≤ 3 tháng.' },
    'LR-5': { title: 'Chắc chắn HCC (Definitely HCC)', tier: 'severe', mgmt: 'Đủ tiêu chuẩn chẩn đoán xác định HCC (không bắt buộc sinh thiết trước điều trị theo AASLD / Bộ Y tế).' }
  };

  /**
   * Chuẩn ACR LI-RADS v2018 Diagnostic Table
   */
  function computeCoreLiRads(aphe, sizeBucket, features) {
    const count = (features.washout ? 1 : 0) + (features.capsule ? 1 : 0) + (features.growth ? 1 : 0);
    if (aphe === 'none') {
      if (sizeBucket === 'lt20' || sizeBucket === 'lt10' || sizeBucket === '10to19') {
        return count >= 2 ? 'LR-4' : 'LR-3';
      }
      // >= 20 mm
      return count >= 1 ? 'LR-4' : 'LR-3';
    }
    // Nonrim APHE present
    if (sizeBucket === 'lt10') {
      return count >= 1 ? 'LR-4' : 'LR-3';
    }
    if (sizeBucket === '10to19') {
      if (count === 0) return 'LR-3';
      if (count === 1) {
        // Capsule alone -> LR-4; Washout or Threshold growth -> LR-5 (v2018 rule)
        return (features.washout || features.growth) ? 'LR-5' : 'LR-4';
      }
      return 'LR-5';
    }
    // >= 20 mm
    return count >= 1 ? 'LR-5' : 'LR-4';
  }

  function applyAncillary(cat, anc) {
    if (anc === 'up' && cat === 'LR-3') return 'LR-4'; // Ancillary NEVER upgrades LR-4 to LR-5!
    if (anc === 'down' && cat === 'LR-5') return 'LR-4';
    if (anc === 'down' && cat === 'LR-4') return 'LR-3';
    return cat;
  }

  function mountLiRadsTool(container, ctx) {
    const ui = global.MedUI;
    const state = {
      mode: 'table', // 'table' | 'direct'
      directCat: 'LR-M',
      aphe: 'nonrim', // 'none' | 'nonrim'
      sizeMm: '16',
      washout: true,
      capsule: false,
      growth: false,
      ancillary: 'none' // 'none' | 'up' | 'down'
    };

    function getSizeBucket(mm) {
      if (mm < 10) return 'lt10';
      if (mm < 20) return '10to19';
      return 'ge20';
    }

    function render() {
      const mm = ui.setSafeNum(state.sizeMm);
      const bucket = getSizeBucket(mm);
      const featCount = (state.washout ? 1 : 0) + (state.capsule ? 1 : 0) + (state.growth ? 1 : 0);

      let baseCat = 'LR-3';
      let finalCat = 'LR-3';
      let meta = CORE_META['LR-3'];

      if (state.mode === 'direct') {
        finalCat = state.directCat;
        meta = DIRECT_CATS[finalCat];
      } else {
        baseCat = computeCoreLiRads(state.aphe, bucket, state);
        finalCat = applyAncillary(baseCat, state.ancillary);
        meta = CORE_META[finalCat];
      }

      ctx.setLivePill(`<span style="color:${ui.tierColorVar(meta.tier)};">${finalCat}</span><span style="color:var(--text-muted);font-weight:500;">• LI-RADS v2018</span>`);

      const featNames = [];
      if (state.washout) featNames.push('Thải thuốc không ngoại vi (Washout)');
      if (state.capsule) featNames.push('Vỏ ngấm thuốc (Capsule)');
      if (state.growth) featNames.push('Tăng trưởng đạt ngưỡng (≥50%/≤6 tháng)');

      const report = state.mode === 'direct'
        ? `PHÂN LOẠI TỔN THƯƠNG GAN THEO ACR CT/MRI LI-RADS v2018\n- Kết luận: ${finalCat} — ${meta.title}\n- Mô tả: ${meta.desc}`
        : [
            `PHÂN LOẠI TỔN THƯƠNG GAN THEO ACR CT/MRI LI-RADS v2018`,
            `- Kết luận: ${finalCat}${finalCat !== baseCat ? ` (từ bảng gốc ${baseCat} đã hiệu chỉnh đặc điểm phụ)` : ''} — ${meta.title}`,
            `- Kích thước: ${mm > 0 ? mm + ' mm' : (bucket === 'lt10' ? '< 10 mm' : bucket === '10to19' ? '10–19 mm' : '≥ 20 mm')}`,
            `- APHE thì động mạch: ${state.aphe === 'nonrim' ? 'Có (Nonrim APHE)' : 'Không (hoặc chỉ ngấm viền)'}`,
            `- Tiêu chuẩn chính bổ sung (${featCount}/3): ${featNames.length ? featNames.join('; ') : 'Không'}`,
            `- Hướng xử trí tham khảo: ${meta.mgmt}`
          ].join('\n');

      // Highlight cell in v2018 matrix
      const rowKey = state.aphe === 'none'
        ? (bucket === 'ge20' ? 'n_ge20' : 'n_lt20')
        : (bucket === 'lt10' ? 'a_lt10' : bucket === '10to19' ? 'a_1019' : 'a_ge20');
      const colIdx = featCount === 0 ? 0 : featCount === 1 ? 1 : 2;
      const isCell = (rk, ci) => state.mode === 'table' && rowKey === rk && colIdx === ci ? 'cell-active' : '';

      container.innerHTML = `
        <div class="tool-subtabs" role="tablist">
          <button type="button" class="subtab-btn ${state.mode === 'table' ? 'active' : ''}" data-lrmode="table">Bảng chẩn đoán (LR-3 / 4 / 5)</button>
          <button type="button" class="subtab-btn ${state.mode === 'direct' ? 'active' : ''}" data-lrmode="direct">Phân loại trực tiếp (NC, 1, 2, TIV, M)</button>
        </div>

        <div class="tool-grid">
          <div class="tool-main-col">
            ${state.mode === 'direct'
              ? `<section class="card">
                  <div class="card-header"><h2 class="card-title">Chọn phân loại LI-RADS trực tiếp</h2></div>
                  <div class="form-section">
                    <div class="check-list">
                      ${Object.entries(DIRECT_CATS).map(
                        ([k, v]) => `
                        <button type="button" class="option-card ${state.directCat === k ? 'is-selected' : ''}" data-dcat="${k}">
                          <span class="option-card-head">
                            <span class="option-card-title">${k} — ${ui.esc(v.title)}</span>
                            <span class="pt-badge">${k}</span>
                          </span>
                          <span class="option-card-sub">${ui.esc(v.desc)}</span>
                        </button>`
                      ).join('')}
                    </div>
                  </div>
                </section>`
              : `<section class="card">
                  <div class="card-header"><h2 class="card-title">Các tiêu chuẩn chính ACR LI-RADS v2018</h2></div>

                  <div class="form-section">
                    <div class="form-section-title">1. Ngấm thuốc mạnh thì động mạch (APHE)</div>
                    <div class="option-grid">
                      <button type="button" class="option-card ${state.aphe === 'nonrim' ? 'is-selected' : ''}" data-aphe="nonrim">
                        <span class="option-card-title">Có — Nonrim APHE</span>
                        <span class="option-card-sub">Ngấm thuốc mạnh hơn nhu mô gan lành, không phải dạng viền.</span>
                      </button>
                      <button type="button" class="option-card ${state.aphe === 'none' ? 'is-selected' : ''}" data-aphe="none">
                        <span class="option-card-title">Không APHE (hoặc chỉ ngấm viền)</span>
                        <span class="option-card-sub">Đồng/giảm tỷ trọng-tín hiệu thì động mạch.</span>
                      </button>
                    </div>
                  </div>

                  <div class="form-section">
                    <div class="form-section-title">2. Kích thước tổn thương lớn nhất</div>
                    <div class="num-input-grid" style="align-items:end;">
                      <div class="num-field">
                        <label for="liradsMm">Nhập kích thước (mm)</label>
                        <div class="num-field-wrap"><input id="liradsMm" type="number" step="1" min="1" value="${ui.esc(state.sizeMm)}" /><span class="num-field-unit">mm</span></div>
                      </div>
                      <div class="segmented" style="height:36px;">
                        <button type="button" data-qsize="7" class="${bucket === 'lt10' ? 'active' : ''}">&lt; 10 mm</button>
                        <button type="button" data-qsize="15" class="${bucket === '10to19' ? 'active' : ''}">10–19 mm</button>
                        <button type="button" data-qsize="25" class="${bucket === 'ge20' ? 'active' : ''}">≥ 20 mm</button>
                      </div>
                    </div>
                  </div>

                  <div class="form-section">
                    <div class="form-section-title">3. Các tiêu chuẩn chính bổ sung (${featCount}/3)</div>
                    <div class="check-list">
                      <button type="button" class="check-item ${state.washout ? 'is-selected' : ''}" data-lf="washout">
                        <span class="check-item-left"><span class="check-box">${state.washout ? '✓' : ''}</span><span><div class="check-text-title">Thải thuốc không ngoại vi (Nonperipheral washout)</div><div class="check-text-sub">Giảm ngấm thuốc tương đối so với nhu mô gan ở thì tĩnh mạch cửa / thì muộn.</span></span></span>
                      </button>
                      <button type="button" class="check-item ${state.capsule ? 'is-selected' : ''}" data-lf="capsule">
                        <span class="check-item-left"><span class="check-box">${state.capsule ? '✓' : ''}</span><span><div class="check-text-title">Vỏ ngấm thuốc (Enhancing capsule)</div><div class="check-text-sub">Viền bao trơn láng, đều đặn quanh tổn thương ngấm thuốc ở thì cửa / muộn.</span></span></span>
                      </button>
                      <button type="button" class="check-item ${state.growth ? 'is-selected' : ''}" data-lf="growth">
                        <span class="check-item-left"><span class="check-box">${state.growth ? '✓' : ''}</span><span><div class="check-text-title">Tăng trưởng đạt ngưỡng (Threshold growth)</div><div class="check-text-sub">Tăng ≥ 50% đường kính trong vòng ≤ 6 tháng.</span></span></span>
                      </button>
                    </div>
                  </div>

                  <div class="form-section">
                    <div class="form-section-title">4. Hiệu chỉnh bằng đặc điểm phụ (Ancillary features — tùy chọn)</div>
                    <div class="segmented">
                      <button type="button" data-anc="none" class="${state.ancillary === 'none' ? 'active' : ''}">Không đổi</button>
                      <button type="button" data-anc="up" class="${state.ancillary === 'up' ? 'active' : ''}">Nghi ác (+1, tối đa LR-4)</button>
                      <button type="button" data-anc="down" class="${state.ancillary === 'down' ? 'active' : ''}">Nghi lành (−1)</button>
                    </div>
                    <p class="form-hint" style="margin-top:8px;">Theo ACR LI-RADS v2018: đặc điểm phụ <strong>KHÔNG BAO GIỜ</strong> nâng từ LR-4 lên LR-5.</p>
                  </div>
                </section>

                <section class="card">
                  <div class="card-header"><h2 class="card-title">Bảng chẩn đoán ACR LI-RADS v2018 (tự tô sáng ô kết quả)</h2></div>
                  <div class="card-body" style="padding:12px;overflow-x:auto;">
                    <table class="matrix-table">
                      <thead>
                        <tr><th>APHE</th><th>Kích thước</th><th>0 tiêu chuẩn thêm</th><th>1 tiêu chuẩn thêm</th><th>≥ 2 tiêu chuẩn thêm</th></tr>
                      </thead>
                      <tbody>
                        <tr><td rowspan="2"><strong>Không APHE</strong></td><td>&lt; 20 mm</td><td class="${isCell('n_lt20', 0)}">LR-3</td><td class="${isCell('n_lt20', 1)}">LR-3</td><td class="${isCell('n_lt20', 2)}">LR-4</td></tr>
                        <tr><td>≥ 20 mm</td><td class="${isCell('n_ge20', 0)}">LR-3</td><td class="${isCell('n_ge20', 1)}">LR-4</td><td class="${isCell('n_ge20', 2)}">LR-4</td></tr>
                        <tr><td rowspan="3"><strong>Nonrim APHE</strong></td><td>&lt; 10 mm</td><td class="${isCell('a_lt10', 0)}">LR-3</td><td class="${isCell('a_lt10', 1)}">LR-4</td><td class="${isCell('a_lt10', 2)}">LR-4</td></tr>
                        <tr><td>10–19 mm</td><td class="${isCell('a_1019', 0)}">LR-3</td><td class="${isCell('a_1019', 1)}">LR-4 (vỏ)<br/>LR-5 (thải/tăng)</td><td class="${isCell('a_1019', 2)}">LR-5</td></tr>
                        <tr><td>≥ 20 mm</td><td class="${isCell('a_ge20', 0)}">LR-4</td><td class="${isCell('a_ge20', 1)}">LR-5</td><td class="${isCell('a_ge20', 2)}">LR-5</td></tr>
                      </tbody>
                    </table>
                  </div>
                </section>`}
          </div>

          <aside class="summary-column">
            ${ui.renderResultHero({
              title: 'Kết quả ACR LI-RADS v2018',
              bigText: finalCat,
              subText: `${meta.title}${meta.mgmt ? ' — ' + meta.mgmt : ''}${meta.desc ? ' — ' + meta.desc : ''}`,
              tier: meta.tier,
              pillText: state.mode === 'table' && finalCat !== baseCat ? `Gốc: ${baseCat}` : 'Áp dụng nhóm nguy cơ cao'
            })}

            <section class="card">
              <div class="card-body" style="padding:12px;">
                <div class="clinical-alert" style="margin-top:0;">
                  <strong>Điều kiện áp dụng LI-RADS:</strong> Chỉ dùng cho bệnh nhân <strong>nguy cơ cao HCC</strong> (xơ gan, viêm gan B mạn, đang mắc hoặc tiền sử HCC). Không áp dụng cho trẻ em, xơ gan do tim/bệnh mạch máu gan (Budd–Chiari...).
                </div>
              </div>
            </section>

            ${ui.renderReportCard({ idPrefix: 'lira', text: report })}
          </aside>
        </div>
      `;

      container.querySelectorAll('[data-lrmode]').forEach((b) => b.addEventListener('click', () => { state.mode = b.getAttribute('data-lrmode'); render(); }));
      container.querySelectorAll('[data-dcat]').forEach((b) => b.addEventListener('click', () => { state.directCat = b.getAttribute('data-dcat'); render(); }));
      container.querySelectorAll('[data-aphe]').forEach((b) => b.addEventListener('click', () => { state.aphe = b.getAttribute('data-aphe'); render(); }));
      container.querySelectorAll('[data-qsize]').forEach((b) => b.addEventListener('click', () => { state.sizeMm = b.getAttribute('data-qsize'); render(); }));
      container.querySelectorAll('[data-anc]').forEach((b) => b.addEventListener('click', () => { state.ancillary = b.getAttribute('data-anc'); render(); }));
      container.querySelectorAll('[data-lf]').forEach((b) => b.addEventListener('click', () => {
        const k = b.getAttribute('data-lf');
        state[k] = !state[k];
        render();
      }));
      const mmEl = container.querySelector('#liradsMm');
      if (mmEl) {
        mmEl.addEventListener('input', () => {
          const prevBucket = getSizeBucket(ui.setSafeNum(state.sizeMm));
          state.sizeMm = mmEl.value;
          const newBucket = getSizeBucket(ui.setSafeNum(state.sizeMm));
          if (prevBucket !== newBucket) {
            render();
            const restored = container.querySelector('#liradsMm');
            if (restored) restored.focus();
          } else {
            const ta = container.querySelector('#liraReportOutput');
            if (ta) ta.value = ta.value.replace(/- Kích thước: .+/, `- Kích thước: ${ui.setSafeNum(state.sizeMm)} mm`);
          }
        });
      }

      ui.bindReportCard(container, 'lira', ctx, 'Đã sao chép kết quả LI-RADS v2018');
    }

    render();
  }

  global.MedTools.register({
    id: 'li-rads',
    name: 'ACR CT/MRI LI-RADS v2018 (U gan HCC)',
    shortName: 'LI-RADS v2018',
    category: 'Hệ thống RADS (ACR)',
    description: 'Bảng chẩn đoán LR-1 đến LR-5, LR-TIV, LR-M',
    keywords: ['li-rads', 'lirads', 'hcc', 'u gan', 'aphe', 'washout', '2018', 'acr'],
    status: 'ready',
    mount: mountLiRadsTool
  });
})(window);
