/**
 * ACR Lung-RADS v2022 — Phân loại & Quản lý nốt phổi trên CT liều thấp (LDCT) tầm soát
 */
(function (global) {
  'use strict';

  const CAT_META = {
    '0': { label: 'Chưa hoàn chỉnh', risk: '—', tier: 'neutral', mgmt: 'Cần bổ sung phim cũ để so sánh, chụp lại phần bị mờ/nhiễu, hoặc chụp LDCT theo dõi sau 1–3 tháng nếu nghi ngờ viêm nhiễm cấp.' },
    '1': { label: 'Âm tính', risk: '< 1%', tier: 'good', mgmt: 'Tiếp tục tầm soát LDCT định kỳ sau 12 tháng.' },
    '2': { label: 'Hình thái / hành vi lành tính', risk: '< 1%', tier: 'good', mgmt: 'Tiếp tục tầm soát LDCT định kỳ sau 12 tháng.' },
    '3': { label: 'Có khả năng lành tính', risk: '1% – 2%', tier: 'mod', mgmt: 'Chụp LDCT theo dõi sau 6 tháng. Nếu ổn định hoặc nhỏ lại → hạ xuống Category 2.' },
    '4A': { label: 'Nghi ngờ', risk: '5% – 15%', tier: 'large', mgmt: 'Chụp LDCT theo dõi sau 3 tháng. Có thể cân nhắc PET/CT nếu nốt đặc hoặc thành phần đặc ≥ 8 mm.' },
    '4B': { label: 'Rất nghi ngờ', risk: '> 15%', tier: 'severe', mgmt: 'Chụp CT ngực chẩn đoán (± thuốc cản quang), PET/CT và/hoặc sinh thiết mô / hội chẩn chuyên khoa tùy lâm sàng.' },
    '4X': { label: 'Nghi ngờ ác tính rất cao', risk: '> 15%', tier: 'severe', mgmt: 'CT ngực chẩn đoán, PET/CT, sinh thiết mô hoặc hội chẩn phẫu thuật lồng ngực khẩn.' }
  };

  function classifyLungRads(state) {
    if (state.quickOverride === '0') return '0';
    if (state.quickOverride === '1') return '1';

    const total = state.meanSize;
    const solid = state.solidMean;
    const ctx = state.context; // 'baseline' | 'new' | 'growing' | 'stable'
    const type = state.noduleType;
    let cat = '2';

    if (type === 'solid') {
      if (ctx === 'stable') {
        cat = '2';
      } else if (ctx === 'baseline') {
        if (total < 6) cat = '2';
        else if (total < 8) cat = '3';
        else if (total < 15) cat = '4A';
        else cat = '4B';
      } else if (ctx === 'new') {
        if (total < 4) cat = '2';
        else if (total < 6) cat = '3';
        else if (total < 8) cat = '4A';
        else cat = '4B';
      } else if (ctx === 'growing') {
        cat = total < 8 ? '4A' : '4B';
      }
    } else if (type === 'part-solid') {
      if (ctx === 'stable') {
        cat = '2';
      } else if (ctx === 'baseline') {
        if (total < 6) cat = '2';
        else if (solid < 6) cat = '3';
        else if (solid < 8) cat = '4A';
        else cat = '4B';
      } else if (ctx === 'new') {
        if (total < 6) cat = '3';
        else if (solid >= 6) cat = '4B';
        else if (solid >= 4) cat = '4A';
        else cat = '3';
      } else if (ctx === 'growing') {
        cat = solid >= 4 ? '4B' : '4A';
      }
    } else if (type === 'non-solid') {
      if (ctx === 'stable') {
        cat = '2';
      } else if (ctx === 'baseline') {
        cat = total < 30 ? '2' : '3';
      } else if (ctx === 'new') {
        cat = total < 30 ? '3' : '4A';
      } else if (ctx === 'growing') {
        cat = total >= 30 ? '4B' : '3';
      }
    } else if (type === 'airway') {
      cat = ctx === 'growing' ? '4B' : '4A';
    } else if (type === 'cyst') {
      cat = ctx === 'growing' ? '4B' : '4A';
    }

    // 4X upgrade rule: only applies to Category 3 or 4A/4B with suspicious features
    if (state.mod4X && (cat === '3' || cat === '4A' || cat === '4B')) {
      cat = '4X';
    }
    return cat;
  }

  function mountLungRadsTool(container, ctx) {
    const ui = global.MedUI;
    const state = {
      quickOverride: 'auto', // 'auto' | '0' | '1'
      noduleType: 'solid',   // 'solid' | 'part-solid' | 'non-solid' | 'airway' | 'cyst'
      context: 'baseline',   // 'baseline' | 'new' | 'growing' | 'stable'
      longMm: '7.5',
      shortMm: '6.5',
      solidLongMm: '4.0',
      solidShortMm: '3.0',
      mod4X: false,
      modS: false
    };

    function getMeans() {
      const l = ui.setSafeNum(state.longMm);
      const s = ui.setSafeNum(state.shortMm);
      const meanSize = l > 0 && s > 0 ? Math.round(((l + s) / 2) * 10) / 10 : Math.round((l || s) * 10) / 10;

      const sl = ui.setSafeNum(state.solidLongMm);
      const ss = ui.setSafeNum(state.solidShortMm);
      const solidMean = sl > 0 && ss > 0 ? Math.round(((sl + ss) / 2) * 10) / 10 : Math.round((sl || ss) * 10) / 10;
      return { meanSize, solidMean };
    }

    function render() {
      const { meanSize, solidMean } = getMeans();
      const cat = classifyLungRads({ ...state, meanSize, solidMean });
      const meta = CAT_META[cat];
      const fullCat = `Lung-RADS ${cat}${state.modS && cat !== '0' ? 'S' : ''}`;

      ctx.setLivePill(`<span style="color:${ui.tierColorVar(meta.tier)};">${fullCat}</span><span style="color:var(--text-muted);font-weight:500;">• Nguy cơ: ${meta.risk}</span>`);

      const typeNames = {
        solid: 'Nốt đặc (Solid)',
        'part-solid': 'Nốt bán đặc (Part-solid)',
        'non-solid': 'Nốt kính mờ thuần túy (Non-solid / GGN)',
        airway: 'Nốt đường thở (Airway nodule)',
        cyst: 'Kén phổi không điển hình (Atypical cyst)'
      };
      const ctxNames = {
        baseline: 'Phát hiện lần đầu (Baseline)',
        new: 'Nốt mới xuất hiện (New)',
        growing: 'Tăng kích thước (> 1,5 mm/12 tháng)',
        stable: 'Ổn định / phát triển rất chậm'
      };

      const report = [
        `PHÂN LOẠI NỐT PHỔI THEO ACR LUNG-RADS v2022`,
        `- Phân loại: ${fullCat} — ${meta.label}`,
        state.quickOverride === 'auto'
          ? `- Đặc điểm: ${typeNames[state.noduleType]} • ${ctxNames[state.context]}\n- Đường kính trung bình: ${meanSize.toFixed(1)} mm${state.noduleType === 'part-solid' ? ` (phần đặc: ${solidMean.toFixed(1)} mm)` : ''}`
          : `- Tiêu chí chọn nhanh: ${state.quickOverride === '0' ? 'Chưa hoàn chỉnh / cần so sánh phim cũ / tổn thương viêm nhiễm' : 'Không có nốt hoặc nốt lành tính điển hình (vôi hóa đặc trưng / chứa mỡ / cạnh màng phổi ≤ 10 mm bờ đều)'}`,
        state.mod4X ? '- Dấu hiệu nâng bậc 4X: Có (tua gai, co kéo cấu trúc, hạch vùng hoặc GGN tăng gấp đôi thể tích trong 1 năm).' : '',
        state.modS ? '- Ký hiệu S: Có phát hiện lâm sàng đáng kể ngoài ung thư phổi (vôi hóa mạch vành, phình ĐM chủ, bệnh phổi kẽ...).' : '',
        `- Nguy cơ ác tính ước tính: ${meta.risk}`,
        `- Khuyến cáo xử trí: ${meta.mgmt}`
      ].filter(Boolean).join('\n');

      container.innerHTML = `
        <div class="tool-grid">
          <div class="tool-main-col">
            <section class="card">
              <div class="card-header">
                <h2 class="card-title">Đánh giá nốt phổi — ACR Lung-RADS v2022</h2>
                <div class="segmented">
                  <button type="button" data-lrov="auto" class="${state.quickOverride === 'auto' ? 'active' : ''}">Phân loại chi tiết</button>
                  <button type="button" data-lrov="0" class="${state.quickOverride === '0' ? 'active' : ''}">Nhóm 0</button>
                  <button type="button" data-lrov="1" class="${state.quickOverride === '1' ? 'active' : ''}">Nhóm 1</button>
                </div>
              </div>

              ${state.quickOverride !== 'auto'
                ? `<div class="form-section">
                    <p class="interp-body">${state.quickOverride === '0'
                      ? '<strong>Category 0:</strong> Chưa hoàn chỉnh (thiếu phim cũ để so sánh, mờ nhiễu ảnh, hoặc tổn thương đông đặc/viêm nhiễm mới nghi ngờ cần LDCT kiểm tra lại sau 1–3 tháng).'
                      : '<strong>Category 1:</strong> Không có nốt phổi; hoặc nốt lành tính điển hình (vôi hóa toàn bộ, trung tâm, bỏng ngô, vòng đồng tâm; chứa mỡ đại thể); hoặc nốt đặc cạnh màng phổi ≤ 10 mm bờ đều hình tam giác/thấu kính.'}</p>
                  </div>`
                : `
                <div class="form-section">
                  <div class="form-section-title">1. Tính chất / Loại tổn thương</div>
                  <div class="option-grid">
                    ${Object.entries(typeNames).map(
                      ([k, v]) => `
                      <button type="button" class="option-card ${state.noduleType === k ? 'is-selected' : ''}" data-ltype="${k}">
                        <span class="option-card-title">${ui.esc(v)}</span>
                      </button>`
                    ).join('')}
                  </div>
                </div>

                <div class="form-section">
                  <div class="form-section-title">2. Diễn tiến theo thời gian</div>
                  <div class="option-grid">
                    ${Object.entries(ctxNames).map(
                      ([k, v]) => `
                      <button type="button" class="option-card ${state.context === k ? 'is-selected' : ''}" data-lctx="${k}">
                        <span class="option-card-title">${ui.esc(v)}</span>
                      </button>`
                    ).join('')}
                  </div>
                </div>

                <div class="form-section">
                  <div class="form-section-title">3. Kích thước nốt (tự tính đường kính trung bình)</div>
                  <p class="form-hint">ACR v2022 tính bằng <strong>trung bình cộng trục dài và trục ngắn</strong> làm tròn 1 chữ số thập phân (mm). Tăng kích thước = tăng &gt; 1,5 mm/12 tháng.</p>
                  <div class="num-input-grid">
                    <div class="num-field">
                      <label for="lrLong">Trục dài (toàn bộ nốt)</label>
                      <div class="num-field-wrap"><input id="lrLong" type="number" step="0.1" min="0" value="${ui.esc(state.longMm)}" /><span class="num-field-unit">mm</span></div>
                    </div>
                    <div class="num-field">
                      <label for="lrShort">Trục ngắn (⊥ trục dài)</label>
                      <div class="num-field-wrap"><input id="lrShort" type="number" step="0.1" min="0" value="${ui.esc(state.shortMm)}" /><span class="num-field-unit">mm</span></div>
                    </div>
                    ${state.noduleType === 'part-solid'
                      ? `<div class="num-field">
                          <label for="lrSLong">Phần đặc — Trục dài</label>
                          <div class="num-field-wrap"><input id="lrSLong" type="number" step="0.1" min="0" value="${ui.esc(state.solidLongMm)}" /><span class="num-field-unit">mm</span></div>
                        </div>
                        <div class="num-field">
                          <label for="lrSShort">Phần đặc — Trục ngắn</label>
                          <div class="num-field-wrap"><input id="lrSShort" type="number" step="0.1" min="0" value="${ui.esc(state.solidShortMm)}" /><span class="num-field-unit">mm</span></div>
                        </div>`
                      : ''}
                  </div>
                  <div class="inline-calc-bar">
                    <span>Đường kính trung bình: <strong class="inline-calc-val" id="lrMeanTxt">${meanSize.toFixed(1)} mm</strong></span>
                    ${state.noduleType === 'part-solid' ? `<span>Thành phần đặc: <strong class="inline-calc-val" id="lrSMeanTxt">${solidMean.toFixed(1)} mm</strong></span>` : ''}
                  </div>
                </div>

                <div class="form-section">
                  <div class="form-section-title">4. Đặc điểm bổ sung &amp; Ký hiệu (Modifiers)</div>
                  <div class="check-list">
                    <button type="button" class="check-item is-danger ${state.mod4X ? 'is-selected' : ''}" id="lr4XBtn">
                      <span class="check-item-left">
                        <span class="check-box">${state.mod4X ? '✓' : ''}</span>
                        <span>
                          <div class="check-text-title">Đặc điểm nghi ngờ ác tính cao (nâng bậc 4X)</div>
                          <div class="check-text-sub">Bờ tua gai (spiculation), co kéo cấu trúc, hạch vùng to hoặc nốt kính mờ tăng gấp đôi trong 1 năm</div>
                        </span>
                      </span>
                      <span class="pt-badge">4X</span>
                    </button>
                    <button type="button" class="check-item ${state.modS ? 'is-selected' : ''}" id="lrSBtn">
                      <span class="check-item-left">
                        <span class="check-box">${state.modS ? '✓' : ''}</span>
                        <span>
                          <div class="check-text-title">Ký hiệu S — Phát hiện đáng kể ngoài ung thư phổi</div>
                          <div class="check-text-sub">Ví dụ: vôi hóa động mạch vành nặng, phình động mạch chủ, bệnh phổi kẽ, u tuyến thượng thận...</div>
                        </span>
                      </span>
                      <span class="pt-badge">+S</span>
                    </button>
                  </div>
                </div>`}
            </section>
          </div>

          <aside class="summary-column">
            ${ui.renderResultHero({
              title: 'Kết luận ACR Lung-RADS v2022',
              bigText: `Cat. ${cat}${state.modS && cat !== '0' ? 'S' : ''}`,
              subText: `${meta.label} — ${meta.mgmt}`,
              tier: meta.tier,
              pillText: `Nguy cơ ác tính: ${meta.risk}`,
              metrics: [
                { label: 'ĐK trung bình', value: state.quickOverride === 'auto' ? `${meanSize.toFixed(1)} mm` : '—' },
                { label: 'Theo dõi LDCT', value: cat === '1' || cat === '2' ? '12 tháng' : cat === '3' ? '6 tháng' : cat === '4A' ? '3 tháng' : cat === '0' ? '1–3 tháng' : 'Chẩn đoán / PET' }
              ]
            })}

            ${ui.renderReportCard({ idPrefix: 'lr', text: report })}
          </aside>
        </div>

        <section class="card reference-section">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-tab="refs" role="tab">Tài liệu tham khảo</button>
          </div>
          <div class="tab-panel active" data-panel="refs">
            <ol class="ref-list">
              <li>American College of Radiology (ACR). Lung CT Screening Reporting &amp; Data System (Lung-RADS v2022). Published November 2022.</li>
              <li>Radiopaedia.org — Lung-RADS v2022 classification summary.</li>
            </ol>
          </div>
        </section>
      `;

      container.querySelectorAll('[data-lrov]').forEach((b) => b.addEventListener('click', () => { state.quickOverride = b.getAttribute('data-lrov'); render(); }));
      container.querySelectorAll('[data-ltype]').forEach((b) => b.addEventListener('click', () => { state.noduleType = b.getAttribute('data-ltype'); render(); }));
      container.querySelectorAll('[data-lctx]').forEach((b) => b.addEventListener('click', () => { state.context = b.getAttribute('data-lctx'); render(); }));
      const b4x = container.querySelector('#lr4XBtn');
      if (b4x) b4x.addEventListener('click', () => { state.mod4X = !state.mod4X; render(); });
      const bs = container.querySelector('#lrSBtn');
      if (bs) bs.addEventListener('click', () => { state.modS = !state.modS; render(); });

      const bindNum = (sel, key) => {
        const el = container.querySelector(sel);
        if (el) {
          el.addEventListener('input', () => {
            state[key] = el.value;
            const prev = cat;
            const nextCat = classifyLungRads({ ...state, ...getMeans() });
            if (nextCat !== prev) {
              const aid = el.id;
              render();
              const rest = container.querySelector('#' + aid);
              if (rest) { rest.focus(); }
            } else {
              const ms = getMeans();
              const mt = container.querySelector('#lrMeanTxt');
              if (mt) mt.textContent = `${ms.meanSize.toFixed(1)} mm`;
              const smt = container.querySelector('#lrSMeanTxt');
              if (smt) smt.textContent = `${ms.solidMean.toFixed(1)} mm`;
              const ta = container.querySelector('#lrReportOutput');
              if (ta) {
                const m = CAT_META[nextCat];
                ta.value = `PHÂN LOẠI NỐT PHỔI THEO ACR LUNG-RADS v2022\n- Phân loại: Lung-RADS ${nextCat}${state.modS ? 'S' : ''} — ${m.label}\n- Đường kính trung bình: ${ms.meanSize.toFixed(1)} mm${state.noduleType === 'part-solid' ? ` (phần đặc: ${ms.solidMean.toFixed(1)} mm)` : ''}\n- Khuyến cáo: ${m.mgmt}`;
              }
            }
          });
        }
      };
      bindNum('#lrLong', 'longMm');
      bindNum('#lrShort', 'shortMm');
      bindNum('#lrSLong', 'solidLongMm');
      bindNum('#lrSShort', 'solidShortMm');

      ui.bindReportCard(container, 'lr', ctx, 'Đã sao chép kết quả Lung-RADS v2022');
      ui.bindTabs(container);
    }

    render();
  }

  global.MedTools.register({
    id: 'lung-rads',
    name: 'ACR Lung-RADS v2022 (Nốt phổi LDCT)',
    shortName: 'Lung-RADS v2022',
    category: 'Hệ thống RADS (ACR)',
    description: 'Phân loại nốt đặc, bán đặc, kính mờ & lịch theo dõi',
    keywords: ['lung-rads', 'lungrads', 'not phoi', 'ldct', '2022', 'acr', 'ung thu phoi'],
    status: 'ready',
    mount: mountLungRadsTool
  });
})(window);
