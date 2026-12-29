/**
 * ACR O-RADS — Siêu âm (US v2022) & MRI (v2022) đánh giá khối u buồng trứng / phần phụ
 */
(function (global) {
  'use strict';

  const US_CAT_META = {
    0: { label: 'Chưa hoàn chỉnh', risk: '—', tier: 'neutral', mgmt: 'Đánh giá lại bằng siêu âm chuyên sâu hoặc chụp MRI tiểu khung.' },
    1: { label: 'Buồng trứng bình thường / Nang sinh lý', risk: '0%', tier: 'good', mgmt: 'Không cần theo dõi hình ảnh thêm.' },
    2: { label: 'Gần như chắc chắn lành tính', risk: '< 1%', tier: 'good', mgmtPre: 'Nang đơn thùy đơn giản ≤ 5 cm: không cần theo dõi; 5–10 cm: theo dõi sau 8–12 tuần. Tổn thương lành tính điển hình < 10 cm: theo dõi tùy loại.', mgmtPost: 'Nang đơn giản ≤ 3 cm: không cần theo dõi; 3–10 cm: siêu âm theo dõi tối thiểu 1 năm.' },
    3: { label: 'Nguy cơ ác tính thấp', risk: '1% – < 10%', tier: 'mod', mgmt: 'Siêu âm theo dõi trong ≤ 6 tháng hoặc hội chẩn chuyên gia siêu âm phụ khoa / cân nhắc MRI tiểu khung nếu không rõ bản chất.' },
    4: { label: 'Nguy cơ ác tính trung bình', risk: '10% – < 50%', tier: 'large', mgmt: 'Chuyển bác sĩ phụ khoa / hội chẩn ung bướu phụ khoa; cân nhắc chụp MRI tiểu khung có tiêm thuốc đối quang từ.' },
    5: { label: 'Nguy cơ ác tính cao', risk: '≥ 50%', tier: 'severe', mgmt: 'Chuyển thẳng chuyên khoa UNG BƯỚU PHỤ KHOA (Gynecologic Oncologist) để xử trí chuyên sâu.' }
  };

  const MRI_CATS = [
    { key: '1', label: 'O-RADS MRI 1 — Buồng trứng bình thường', risk: 'Không áp dụng', tier: 'good', desc: 'Không có tổn thương phần phụ hoặc chỉ có nang sinh lý/hoàng thể < 3 cm ở tiền mãn kinh.' },
    { key: '2', label: 'O-RADS MRI 2 — Gần như chắc chắn lành tính', risk: '< 0,5%', tier: 'good', desc: 'Nang đơn giản, nang lạc nội mạc, nang mỡ (quái), u đặc đồng nhất tín hiệu RẤT THẤP trên cả T2W và DWI b cao (u xơ buồng trứng), không ngấm thuốc.' },
    { key: '3', label: 'O-RADS MRI 3 — Nguy cơ thấp', risk: '~5%', tier: 'mod', desc: 'Nang có vách/protein không thành phần đặc, hoặc mô đặc ngấm thuốc kiểu nguy cơ thấp (đường cong TIC tăng dần chậm hơn cơ tử cung).' },
    { key: '4', label: 'O-RADS MRI 4 — Nguy cơ trung bình', risk: '~50%', tier: 'large', desc: 'Có thành phần đặc ngấm thuốc kiểu nguy cơ trung bình (đường cong TIC tương đương cơ tử cung hoặc tăng nhanh đạt bình nguyên).' },
    { key: '5', label: 'O-RADS MRI 5 — Nguy cơ cao', risk: '~90%', tier: 'severe', desc: 'Có thành phần đặc ngấm thuốc kiểu nguy cơ cao (đường cong TIC sớm & mạnh hơn cơ tử cung) HOẶC có nốt di căn phúc mạc / mạc nối.' }
  ];

  function classifyORadsUS(state) {
    if (state.ascites) return 5;
    switch (state.lesionType) {
      case 'incomplete': return 0;
      case 'normal': return 1;
      case 'classic': return state.sizeGe10 ? 3 : 2;
      case 'unilocular':
        if (state.papillary === 'ge4') return 5;
        if (state.papillary === '1to3') return 4;
        if (state.wall === 'irregular') return 3;
        return state.sizeGe10 ? 3 : 2;
      case 'multilocular':
        if (state.colorScore === 4) return 4;
        if (state.wall === 'irregular') return 4;
        return state.sizeGe10 ? 4 : 3;
      case 'multi_solid':
        return state.colorScore >= 3 ? 5 : 4;
      case 'solid':
        if (state.contour === 'irregular') return 5;
        if (state.colorScore === 1) return 3;
        if (state.colorScore === 4) return 5;
        return 4;
      default:
        return 2;
    }
  }

  function mountORadsTool(container, ctx) {
    const ui = global.MedUI;
    const state = {
      mode: 'us', // 'us' | 'mri'
      menopause: 'pre', // 'pre' | 'post'
      lesionType: 'unilocular',
      sizeGe10: false,
      wall: 'smooth',      // 'smooth' | 'irregular'
      papillary: '0',      // '0' | '1to3' | 'ge4'
      contour: 'smooth',   // 'smooth' | 'irregular'
      colorScore: 1,       // 1..4
      ascites: false,
      mriCat: '2'
    };

    function render() {
      if (state.mode === 'mri') {
        const mObj = MRI_CATS.find((m) => m.key === state.mriCat) || MRI_CATS[1];
        ctx.setLivePill(`<span style="color:${ui.tierColorVar(mObj.tier)};">O-RADS MRI ${mObj.key}</span><span style="color:var(--text-muted);font-weight:500;">• Nguy cơ: ${mObj.risk}</span>`);
        const report = `PHÂN LOẠI KHỐI PHẦN PHỤ THEO ACR O-RADS MRI\n- Kết luận: ${mObj.label}\n- Nguy cơ ác tính ước tính: ${mObj.risk}\n- Mô tả: ${mObj.desc}`;
        container.innerHTML = `
          <div class="tool-subtabs" role="tablist">
            <button type="button" class="subtab-btn" data-omode="us">O-RADS Siêu âm (US v2022)</button>
            <button type="button" class="subtab-btn active" data-omode="mri">O-RADS MRI</button>
          </div>
          <div class="tool-grid">
            <div class="tool-main-col">
              <section class="card">
                <div class="card-header"><h2 class="card-title">Chọn phân loại ACR O-RADS MRI (1 – 5)</h2></div>
                <div class="form-section">
                  <div class="check-list">
                    ${MRI_CATS.map(
                      (m) => `
                      <button type="button" class="option-card ${state.mriCat === m.key ? 'is-selected' : ''}" data-mcat="${m.key}">
                        <span class="option-card-head">
                          <span class="option-card-title">${ui.esc(m.label)}</span>
                          <span class="pt-badge" style="color:${ui.tierColorVar(m.tier)};">${ui.esc(m.risk)}</span>
                        </span>
                        <span class="option-card-sub">${ui.esc(m.desc)}</span>
                      </button>`
                    ).join('')}
                  </div>
                </div>
              </section>
            </div>
            <aside class="summary-column">
              ${ui.renderResultHero({
                title: 'ACR O-RADS MRI',
                bigText: `MRI ${mObj.key}`,
                subText: mObj.desc,
                tier: mObj.tier,
                pillText: `Nguy cơ ác tính: ${mObj.risk}`
              })}
              ${ui.renderReportCard({ idPrefix: 'or', text: report })}
            </aside>
          </div>
        `;
      } else {
        const cat = classifyORadsUS(state);
        const meta = US_CAT_META[cat];
        const mgmtText = cat === 2 ? (state.menopause === 'pre' ? meta.mgmtPre : meta.mgmtPost) : meta.mgmt;

        ctx.setLivePill(`<span style="color:${ui.tierColorVar(meta.tier)};">O-RADS ${cat}</span><span style="color:var(--text-muted);font-weight:500;">• Nguy cơ: ${meta.risk}</span>`);

        const typeLabels = {
          incomplete: 'Đánh giá chưa hoàn chỉnh',
          normal: 'Buồng trứng bình thường / Nang sinh lý (≤ 3 cm ở tiền mãn kinh)',
          classic: 'Tổn thương lành tính điển hình (nang xuất huyết, bì/quái, lạc nội mạc, ứ dịch vòi trứng)',
          unilocular: 'Nang đơn thùy không đặc trưng',
          multilocular: 'Nang đa thùy (không thành phần đặc)',
          multi_solid: 'Nang đa thùy CÓ thành phần đặc / nhú',
          solid: 'Khối đặc (≥ 80% mô đặc)'
        };

        const report = [
          `PHÂN LOẠI TỔN THƯƠNG PHẦN PHỤ THEO ACR O-RADS US v2022`,
          `- Tình trạng nội tiết: ${state.menopause === 'pre' ? 'Tiền mãn kinh' : 'Hậu mãn kinh'}`,
          `- Hình thái: ${typeLabels[state.lesionType]}${state.sizeGe10 ? ' • Kích thước ≥ 10 cm' : ' • Kích thước < 10 cm'}`,
          (state.lesionType === 'solid' || state.lesionType === 'multi_solid' || state.lesionType === 'multilocular') ? `- Điểm mạch Doppler màu (Color Score): CS ${state.colorScore}` : '',
          state.ascites ? '- Có dịch cổ trướng (ascites) / nốt phúc mạc kèm theo.' : '',
          `- Kết luận: O-RADS ${cat} — ${meta.label} (Nguy cơ ác tính: ${meta.risk})`,
          `- Khuyến cáo xử trí: ${mgmtText}`
        ].filter(Boolean).join('\n');

        const showSize = ['classic', 'unilocular', 'multilocular'].includes(state.lesionType);
        const showWall = ['unilocular', 'multilocular'].includes(state.lesionType);
        const showPap = state.lesionType === 'unilocular';
        const showContour = state.lesionType === 'solid';
        const showCS = ['multilocular', 'multi_solid', 'solid'].includes(state.lesionType);

        container.innerHTML = `
          <div class="tool-subtabs" role="tablist">
            <button type="button" class="subtab-btn active" data-omode="us">O-RADS Siêu âm (US v2022)</button>
            <button type="button" class="subtab-btn" data-omode="mri">O-RADS MRI</button>
          </div>

          <div class="tool-grid">
            <div class="tool-main-col">
              <section class="card">
                <div class="card-header">
                  <h2 class="card-title">Đánh giá trên siêu âm — ACR O-RADS US v2022</h2>
                  <div class="segmented">
                    <button type="button" data-meno="pre" class="${state.menopause === 'pre' ? 'active' : ''}">Tiền mãn kinh</button>
                    <button type="button" data-meno="post" class="${state.menopause === 'post' ? 'active' : ''}">Hậu mãn kinh</button>
                  </div>
                </div>

                <div class="form-section">
                  <div class="form-section-title">1. Chọn hình thái tổn thương chính</div>
                  <div class="check-list">
                    ${Object.entries(typeLabels).map(
                      ([k, v]) => `
                      <button type="button" class="option-card ${state.lesionType === k ? 'is-selected' : ''}" data-otype="${k}">
                        <span class="option-card-title">${ui.esc(v)}</span>
                      </button>`
                    ).join('')}
                  </div>
                </div>

                ${showSize
                  ? `<div class="form-section">
                      <div class="form-section-title">2. Kích thước đường kính lớn nhất</div>
                      <div class="segmented">
                        <button type="button" data-osize="0" class="${!state.sizeGe10 ? 'active' : ''}">&lt; 10 cm</button>
                        <button type="button" data-osize="1" class="${state.sizeGe10 ? 'active' : ''}">≥ 10 cm</button>
                      </div>
                    </div>` : ''}

                ${showWall
                  ? `<div class="form-section">
                      <div class="form-section-title">3. Thành trong / Vách</div>
                      <div class="segmented">
                        <button type="button" data-owall="smooth" class="${state.wall === 'smooth' ? 'active' : ''}">Trơn láng đều</button>
                        <button type="button" data-owall="irregular" class="${state.wall === 'irregular' ? 'active' : ''}">Không đều / Dày</button>
                      </div>
                    </div>` : ''}

                ${showPap
                  ? `<div class="form-section">
                      <div class="form-section-title">Thành phần nhú / đặc (Papillary projections)</div>
                      <div class="segmented">
                        <button type="button" data-opap="0" class="${state.papillary === '0' ? 'active' : ''}">Không có</button>
                        <button type="button" data-opap="1to3" class="${state.papillary === '1to3' ? 'active' : ''}">1 – 3 nhú</button>
                        <button type="button" data-opap="ge4" class="${state.papillary === 'ge4' ? 'active' : ''}">≥ 4 nhú</button>
                      </div>
                    </div>` : ''}

                ${showContour
                  ? `<div class="form-section">
                      <div class="form-section-title">Bờ ngoài khối đặc</div>
                      <div class="segmented">
                        <button type="button" data-ocont="smooth" class="${state.contour === 'smooth' ? 'active' : ''}">Bờ đều nhẵn</button>
                        <button type="button" data-ocont="irregular" class="${state.contour === 'irregular' ? 'active' : ''}">Bờ không đều</button>
                      </div>
                    </div>` : ''}

                ${showCS
                  ? `<div class="form-section">
                      <div class="form-section-title">Điểm mạch máu Doppler màu (Color Score 1 – 4)</div>
                      <div class="option-grid compact">
                        ${[
                          { v: 1, t: 'CS 1', s: 'Không có mạch' },
                          { v: 2, t: 'CS 2', s: 'Tưới máu tối thiểu' },
                          { v: 3, t: 'CS 3', s: 'Tưới máu vừa' },
                          { v: 4, t: 'CS 4', s: 'Tăng sinh mạch rất mạnh' }
                        ].map(
                          (c) => `<button type="button" class="option-card ${state.colorScore === c.v ? 'is-selected' : ''}" data-ocs="${c.v}"><span class="option-card-title">${c.t}</span><span class="option-card-sub">${c.s}</span></button>`
                        ).join('')}
                      </div>
                    </div>` : ''}

                <div class="form-section">
                  <button type="button" class="check-item is-danger ${state.ascites ? 'is-selected' : ''}" id="orAscBtn">
                    <span class="check-item-left"><span class="check-box">${state.ascites ? '✓' : ''}</span><span><div class="check-text-title">Dịch cổ trướng (Ascites) và/hoặc nốt phúc mạc</div><div class="check-text-sub">Nâng thẳng lên O-RADS 5 (nguy cơ ác tính ≥ 50%).</div></span></span>
                    <span class="pt-badge">→ 5</span>
                  </button>
                </div>
              </section>
            </div>

            <aside class="summary-column">
              ${ui.renderResultHero({
                title: 'ACR O-RADS US v2022',
                bigText: `O-RADS ${cat}`,
                subText: `${meta.label} — ${mgmtText}`,
                tier: meta.tier,
                pillText: `Nguy cơ ác tính: ${meta.risk}`
              })}
              ${ui.renderReportCard({ idPrefix: 'or', text: report })}
            </aside>
          </div>
        `;
      }

      container.querySelectorAll('[data-omode]').forEach((b) => b.addEventListener('click', () => { state.mode = b.getAttribute('data-omode'); render(); }));
      container.querySelectorAll('[data-mcat]').forEach((b) => b.addEventListener('click', () => { state.mriCat = b.getAttribute('data-mcat'); render(); }));
      container.querySelectorAll('[data-meno]').forEach((b) => b.addEventListener('click', () => { state.menopause = b.getAttribute('data-meno'); render(); }));
      container.querySelectorAll('[data-otype]').forEach((b) => b.addEventListener('click', () => { state.lesionType = b.getAttribute('data-otype'); render(); }));
      container.querySelectorAll('[data-osize]').forEach((b) => b.addEventListener('click', () => { state.sizeGe10 = b.getAttribute('data-osize') === '1'; render(); }));
      container.querySelectorAll('[data-owall]').forEach((b) => b.addEventListener('click', () => { state.wall = b.getAttribute('data-owall'); render(); }));
      container.querySelectorAll('[data-opap]').forEach((b) => b.addEventListener('click', () => { state.papillary = b.getAttribute('data-opap'); render(); }));
      container.querySelectorAll('[data-ocont]').forEach((b) => b.addEventListener('click', () => { state.contour = b.getAttribute('data-ocont'); render(); }));
      container.querySelectorAll('[data-ocs]').forEach((b) => b.addEventListener('click', () => { state.colorScore = Number(b.getAttribute('data-ocs')); render(); }));
      const ascBtn = container.querySelector('#orAscBtn');
      if (ascBtn) ascBtn.addEventListener('click', () => { state.ascites = !state.ascites; render(); });

      ui.bindReportCard(container, 'or', ctx, 'Đã sao chép kết quả O-RADS');
    }

    render();
  }

  global.MedTools.register({
    id: 'o-rads',
    name: 'ACR O-RADS (U buồng trứng / Phần phụ)',
    shortName: 'O-RADS (US & MRI)',
    category: 'Hệ thống RADS (ACR)',
    description: 'O-RADS US v2022 & O-RADS MRI kèm Color Score',
    keywords: ['o-rads', 'orads', 'buong trung', 'phan phu', 'sieu am', 'mri', '2022', 'acr'],
    status: 'ready',
    mount: mountORadsTool
  });
})(window);
