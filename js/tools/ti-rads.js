/**
 * ACR TI-RADS (2017) — Đánh giá & phân tầng nguy cơ nhân tuyến giáp trên siêu âm
 */
(function (global) {
  'use strict';

  const COMPOSITION = [
    { id: 'cystic', label: 'Nang hoặc gần như hoàn toàn nang', pts: 0 },
    { id: 'spongiform', label: 'Dạng bọt biển (spongiform > 50% khoang nang nhỏ)', pts: 0 },
    { id: 'mixed', label: 'Hỗn hợp nang và đặc', pts: 1 },
    { id: 'solid', label: 'Đặc hoặc gần như hoàn toàn đặc', pts: 2 }
  ];

  const ECHOGENICITY = [
    { id: 'anechoic', label: 'Trống âm (anechoic)', pts: 0 },
    { id: 'hyper_iso', label: 'Tăng âm hoặc đồng âm', pts: 1 },
    { id: 'hypo', label: 'Giảm âm (hypoechoic)', pts: 2 },
    { id: 'very_hypo', label: 'Rất giảm âm (kém hơn cơ trước cổ)', pts: 3 }
  ];

  const SHAPE = [
    { id: 'wider', label: 'Chiều rộng > chiều cao (wider-than-tall)', pts: 0 },
    { id: 'taller', label: 'Chiều cao > chiều rộng (taller-than-wide)', pts: 3 }
  ];

  const MARGIN = [
    { id: 'smooth', label: 'Trơn láng / đều', pts: 0 },
    { id: 'ill_defined', label: 'Bờ không rõ ranh giới (ill-defined)', pts: 0 },
    { id: 'lobulated', label: 'Đa cung hoặc không đều (lobulated/irregular)', pts: 2 },
    { id: 'ete', label: 'Xâm lấn ra ngoài vỏ bao tuyến giáp (ETE)', pts: 3 }
  ];

  const FOCI = [
    { id: 'none', label: 'Không có hoặc đuôi sao chổi lớn (> 1 mm trong nang)', pts: 0, exclusive: true },
    { id: 'macro', label: 'Vôi hóa lớn (macrocalcifications, có bóng cản)', pts: 1 },
    { id: 'rim', label: 'Vôi hóa viền ngoại vi (complete/incomplete rim)', pts: 2 },
    { id: 'punctate', label: 'Đốm tăng âm dạng chấm (vi vôi hóa — punctate echogenic foci)', pts: 3 }
  ];

  function getTrCategory(points) {
    if (points === 0) return { tr: 'TR1', label: 'Lành tính (Benign)', risk: '< 1%', tier: 'good', fna: null, fu: null };
    if (points === 2) return { tr: 'TR2', label: 'Không nghi ngờ (Not suspicious)', risk: '< 1,5%', tier: 'good', fna: null, fu: null };
    if (points === 3) return { tr: 'TR3', label: 'Nghi ngờ nhẹ (Mildly suspicious)', risk: '2% – 5%', tier: 'mod', fna: 2.5, fu: 1.5 };
    if (points >= 4 && points <= 6) return { tr: 'TR4', label: 'Nghi ngờ trung bình (Moderately suspicious)', risk: '5% – 20%', tier: 'large', fna: 1.5, fu: 1.0 };
    if (points >= 7) return { tr: 'TR5', label: 'Rất nghi ngờ ác tính (Highly suspicious)', risk: '> 20%', tier: 'severe', fna: 1.0, fu: 0.5 };
    return { tr: 'TR1', label: 'Lành tính (1 điểm quy đổi nhóm thấp)', risk: '< 1,5%', tier: 'good', fna: null, fu: null };
  }

  function getManagement(cat, sizeCm) {
    if (!cat.fna) return 'Không cần chọc hút FNA và không cần theo dõi siêu âm định kỳ.';
    if (!(sizeCm > 0)) {
      return `Chỉ định FNA khi ≥ ${cat.fna.toFixed(1)} cm • Theo dõi siêu âm khi ≥ ${cat.fu.toFixed(1)} cm.`;
    }
    if (sizeCm >= cat.fna) {
      return `KHUYẾN CÁO CHỌC HÚT FNA (nhân ${sizeCm.toFixed(1)} cm ≥ ngưỡng ${cat.fna.toFixed(1)} cm của ${cat.tr}).`;
    }
    if (sizeCm >= cat.fu) {
      const schedule = cat.tr === 'TR3' ? 'năm 1, 3, 5' : cat.tr === 'TR4' ? 'năm 1, 2, 3, 5' : 'mỗi năm trong 5 năm';
      return `THEO DÕI SIÊU ÂM (${schedule}) — nhân ${sizeCm.toFixed(1)} cm nằm giữa ngưỡng theo dõi (${cat.fu.toFixed(1)} cm) và ngưỡng FNA (${cat.fna.toFixed(1)} cm).`;
    }
    return `Chưa đạt ngưỡng theo dõi hoặc FNA (${sizeCm.toFixed(1)} cm < ${cat.fu.toFixed(1)} cm).`;
  }

  function mountTiRadsTool(container, ctx) {
    const ui = global.MedUI;
    const state = {
      lobe: 'Thùy phải',
      comp: 'solid',
      echo: 'hypo',
      shape: 'wider',
      margin: 'smooth',
      foci: new Set(['none']),
      sizeCm: '1.6'
    };

    function calcPoints() {
      const c = (COMPOSITION.find((x) => x.id === state.comp) || COMPOSITION[0]).pts;
      const e = (ECHOGENICITY.find((x) => x.id === state.echo) || ECHOGENICITY[0]).pts;
      const s = (SHAPE.find((x) => x.id === state.shape) || SHAPE[0]).pts;
      const m = (MARGIN.find((x) => x.id === state.margin) || MARGIN[0]).pts;
      let f = 0;
      FOCI.forEach((x) => {
        if (state.foci.has(x.id)) f += x.pts;
      });
      return c + e + s + m + f;
    }

    function render() {
      const total = calcPoints();
      const cat = getTrCategory(total);
      const sizeCm = ui.setSafeNum(state.sizeCm);
      const mgmt = getManagement(cat, sizeCm);

      ctx.setLivePill(
        `<span style="color:${ui.tierColorVar(cat.tier)};">${cat.tr} (${total}đ)</span>` +
        `<span style="color:var(--text-muted);font-weight:500;">• Nguy cơ: ${cat.risk}</span>`
      );

      const compLbl = COMPOSITION.find((x) => x.id === state.comp).label;
      const echoLbl = ECHOGENICITY.find((x) => x.id === state.echo).label;
      const shapeLbl = SHAPE.find((x) => x.id === state.shape).label;
      const marginLbl = MARGIN.find((x) => x.id === state.margin).label;
      const fociLbls = FOCI.filter((x) => state.foci.has(x.id)).map((x) => `${x.label} (+${x.pts})`).join('; ');

      const report = [
        `ĐÁNH GIÁ NHÂN TUYẾN GIÁP THEO ACR TI-RADS (2017)`,
        `- Vị trí: ${state.lobe}${sizeCm > 0 ? ` • Đường kính lớn nhất: ${sizeCm.toFixed(1)} cm` : ''}`,
        `- Thành phần: ${compLbl}`,
        `- Độ hồi âm: ${echoLbl}`,
        `- Hình dạng: ${shapeLbl}`,
        `- Bờ: ${marginLbl}`,
        `- Đốm tăng âm: ${fociLbls}`,
        `- Tổng điểm: ${total} điểm → ${cat.tr} (${cat.label}, nguy cơ ác tính ${cat.risk})`,
        `- Khuyến cáo: ${mgmt}`
      ].join('\n');

      const renderRadioSection = (title, list, key, activeVal) => `
        <div class="form-section">
          <div class="form-section-title">${title}</div>
          <div class="option-grid">
            ${list.map(
              (o) => `
              <button type="button" class="option-card ${activeVal === o.id ? 'is-selected' : ''}" data-tr-group="${key}" data-tr-val="${o.id}">
                <span class="option-card-head">
                  <span class="option-card-title">${ui.esc(o.label)}</span>
                  <span class="pt-badge">${o.pts}đ</span>
                </span>
              </button>`
            ).join('')}
          </div>
        </div>
      `;

      container.innerHTML = `
        <div class="tool-grid">
          <div class="tool-main-col">
            <section class="card">
              <div class="card-header">
                <h2 class="card-title">Chấm điểm 5 đặc điểm siêu âm — ACR TI-RADS (2017)</h2>
                <div class="segmented">
                  ${['Thùy phải', 'Thùy trái', 'Eo giáp'].map(
                    (lb) => `<button type="button" data-trlobe="${lb}" class="${state.lobe === lb ? 'active' : ''}">${lb}</button>`
                  ).join('')}
                </div>
              </div>

              ${renderRadioSection('1. Thành phần (Composition — chọn 1)', COMPOSITION, 'comp', state.comp)}
              ${renderRadioSection('2. Độ hồi âm (Echogenicity — chọn 1)', ECHOGENICITY, 'echo', state.echo)}
              ${renderRadioSection('3. Hình dạng (Shape — chọn 1, mặt cắt ngang)', SHAPE, 'shape', state.shape)}
              ${renderRadioSection('4. Bờ (Margin — chọn 1)', MARGIN, 'margin', state.margin)}

              <div class="form-section">
                <div class="form-section-title">5. Đốm tăng âm (Echogenic foci — chọn tất cả đặc điểm phù hợp)</div>
                <div class="check-list">
                  ${FOCI.map((f) => {
                    const sel = state.foci.has(f.id);
                    return `
                      <button type="button" class="check-item ${f.pts >= 2 ? 'is-danger' : ''} ${sel ? 'is-selected' : ''}" data-tr-focus="${f.id}">
                        <span class="check-item-left">
                          <span class="check-box">${sel ? '✓' : ''}</span>
                          <span class="check-text-title">${ui.esc(f.label)}</span>
                        </span>
                        <span class="pt-badge">+${f.pts}đ</span>
                      </button>`;
                  }).join('')}
                </div>
              </div>

              <div class="form-section">
                <div class="form-section-title">6. Kích thước nhân tuyến giáp lớn nhất</div>
                <div class="num-input-grid" style="max-width:260px;">
                  <div class="num-field">
                    <label for="trSizeCm">Đường kính lớn nhất (cm)</label>
                    <div class="num-field-wrap">
                      <input id="trSizeCm" type="number" step="0.1" min="0" value="${ui.esc(state.sizeCm)}" />
                      <span class="num-field-unit">cm</span>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>

          <aside class="summary-column">
            ${ui.renderResultHero({
              title: 'Kết luận ACR TI-RADS (2017)',
              bigText: `${cat.tr} (${total}đ)`,
              subText: `${cat.label} — ${mgmt}`,
              tier: cat.tier,
              pillText: `Nguy cơ ác tính: ${cat.risk}`,
              metrics: [
                { label: 'Ngưỡng FNA', value: cat.fna ? `≥ ${cat.fna.toFixed(1)} cm` : 'Không' },
                { label: 'Ngưỡng theo dõi', value: cat.fu ? `≥ ${cat.fu.toFixed(1)} cm` : 'Không' }
              ]
            })}

            <section class="card">
              <div class="card-header"><h2 class="card-title">Bảng ngưỡng xử trí ACR TI-RADS</h2></div>
              <div class="card-body" style="padding:12px;">
                <table class="matrix-table">
                  <thead><tr><th>Phân loại</th><th>Điểm</th><th>Theo dõi US</th><th>Chọc hút FNA</th></tr></thead>
                  <tbody>
                    <tr class="${cat.tr === 'TR1' ? 'row-active' : ''}"><td><strong>TR1</strong></td><td>0</td><td>Không</td><td>Không</td></tr>
                    <tr class="${cat.tr === 'TR2' ? 'row-active' : ''}"><td><strong>TR2</strong></td><td>2</td><td>Không</td><td>Không</td></tr>
                    <tr class="${cat.tr === 'TR3' ? 'row-active' : ''}"><td><strong>TR3</strong></td><td>3</td><td>≥ 1,5 cm</td><td>≥ 2,5 cm</td></tr>
                    <tr class="${cat.tr === 'TR4' ? 'row-active' : ''}"><td><strong>TR4</strong></td><td>4–6</td><td>≥ 1,0 cm</td><td>≥ 1,5 cm</td></tr>
                    <tr class="${cat.tr === 'TR5' ? 'row-active' : ''}"><td><strong>TR5</strong></td><td>≥ 7</td><td>≥ 0,5 cm</td><td>≥ 1,0 cm</td></tr>
                  </tbody>
                </table>
              </div>
            </section>

            ${ui.renderReportCard({ idPrefix: 'tr', text: report })}
          </aside>
        </div>

        <section class="card reference-section">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-tab="refs" role="tab">Tài liệu tham khảo</button>
          </div>
          <div class="tab-panel active" data-panel="refs">
            <ol class="ref-list">
              <li>Tessler FN, Middleton WD, Grant EG, et al. ACR Thyroid Imaging, Reporting and Data System (TI-RADS): White Paper of the ACR TI-RADS Committee. <em>J Am Coll Radiol</em>. 2017;14(5):587–595.</li>
              <li><strong>Lưu ý:</strong> Bắt buộc chọn tối đa 2 nhân có điểm cao nhất để sinh thiết FNA và theo dõi tối đa 4 nhân (nếu đa nhân tuyến giáp).</li>
            </ol>
          </div>
        </section>
      `;

      container.querySelectorAll('[data-trlobe]').forEach((b) => b.addEventListener('click', () => { state.lobe = b.getAttribute('data-trlobe'); render(); }));
      container.querySelectorAll('[data-tr-group]').forEach((b) => {
        b.addEventListener('click', () => {
          state[b.getAttribute('data-tr-group')] = b.getAttribute('data-tr-val');
          render();
        });
      });
      container.querySelectorAll('[data-tr-focus]').forEach((b) => {
        b.addEventListener('click', () => {
          const id = b.getAttribute('data-tr-focus');
          if (id === 'none') {
            state.foci.clear();
            state.foci.add('none');
          } else {
            state.foci.delete('none');
            if (state.foci.has(id)) state.foci.delete(id);
            else state.foci.add(id);
            if (state.foci.size === 0) state.foci.add('none');
          }
          render();
        });
      });
      const sEl = container.querySelector('#trSizeCm');
      if (sEl) {
        sEl.addEventListener('input', () => {
          const prev = getManagement(cat, ui.setSafeNum(state.sizeCm));
          state.sizeCm = sEl.value;
          const next = getManagement(cat, ui.setSafeNum(state.sizeCm));
          if (prev !== next) {
            render();
            const rest = container.querySelector('#trSizeCm');
            if (rest) rest.focus();
          }
        });
      }

      ui.bindReportCard(container, 'tr', ctx, 'Đã sao chép kết quả ACR TI-RADS');
      ui.bindTabs(container);
    }

    render();
  }

  global.MedTools.register({
    id: 'ti-rads',
    name: 'ACR TI-RADS 2017 (Nhân tuyến giáp)',
    shortName: 'ACR TI-RADS',
    category: 'Hệ thống RADS (ACR)',
    description: '5 đặc điểm siêu âm, TR1–TR5 & ngưỡng FNA/theo dõi',
    modalities: ['US'],
    keywords: ['ti-rads', 'tirads', 'tuyen giap', 'thyroid', 'sieu am', 'fna', 'acr'],
    status: 'ready',
    mount: mountTiRadsTool
  });
})(window);
