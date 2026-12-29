/**
 * Phân độ thoái hóa khớp gối trên X-quang theo Kellgren–Lawrence (Độ 0 – 4)
 * Hỗ trợ đánh giá độc lập cả khớp gối Phải & Trái.
 */
(function (global) {
  'use strict';

  const GRADES = [
    { v: 0, label: 'Độ 0 — Bình thường', tier: 'good', desc: 'Không gai xương, khe khớp bảo tồn đều, không đặc xương dưới sụn.' },
    { v: 1, label: 'Độ 1 — Nghi ngờ (Doubtful)', tier: 'good', desc: 'Nghi ngờ hẹp khe khớp rất nhẹ và/hoặc có thể có gai xương rất nhỏ (chưa rõ rệt).' },
    { v: 2, label: 'Độ 2 — Nhẹ (Minimal)', tier: 'mod', desc: 'CÓ gai xương rõ rệt và có thể bắt đầu hẹp nhẹ khe khớp (thường khoang đùi–chày trong).' },
    { v: 3, label: 'Độ 3 — Trung bình (Moderate)', tier: 'large', desc: 'Nhiều gai xương vừa, hẹp khe khớp RÕ rệt, có đặc xương dưới sụn và có thể biến dạng nhẹ đầu xương.' },
    { v: 4, label: 'Độ 4 — Nặng (Severe)', tier: 'severe', desc: 'Gai xương lớn, hẹp khít khe khớp (mất khe khớp/tiếp xúc xương–xương), đặc xương dưới sụn đậm và biến dạng rõ đầu xương.' }
  ];

  function renderKneeSVG(grade) {
    const gap = grade === 0 ? 18 : grade === 1 ? 16 : grade === 2 ? 12 : grade === 3 ? 7 : 2;
    const ostSize = grade === 0 ? 0 : grade === 1 ? 3 : grade === 2 ? 6 : grade === 3 ? 10 : 14;
    const color = grade <= 1 ? '#22c55e' : grade === 2 ? '#f59e0b' : grade === 3 ? '#f97316' : '#ef4444';
    const topY = 82 - gap / 2;
    const botY = 82 + gap / 2;

    return `
      <div class="mini-svg-card">
        <svg viewBox="0 0 240 175" xmlns="http://www.w3.org/2000/svg" aria-label="Sơ đồ minh họa thoái hóa khớp gối Kellgren-Lawrence độ ${grade}">
          <!-- Distal femur -->
          <path d="M 78,18 L 78,${topY - 22} C 72,${topY} 96,${topY + 4} 118,${topY - 4} C 140,${topY + 4} 164,${topY} 158,${topY - 22} L 158,18 Z" fill="rgba(226,232,240,0.16)" stroke="${color}" stroke-width="2.2"/>
          <!-- Proximal tibia -->
          <path d="M 70,${botY} C 72,${botY - 3} 164,${botY - 3} 166,${botY} L 156,154 L 80,154 Z" fill="rgba(226,232,240,0.16)" stroke="${color}" stroke-width="2.2"/>
          <!-- Osteophytes -->
          ${ostSize > 0 ? `<path d="M 76,${topY - 4} L ${76 - ostSize},${topY + 2} L 80,${topY + 2}" fill="${color}"/><path d="M 72,${botY + 2} L ${72 - ostSize},${botY - 2} L 76,${botY - 1}" fill="${color}"/>` : ''}
          ${grade >= 3 ? `<path d="M 160,${topY - 4} L ${160 + ostSize * 0.7},${topY + 2} L 156,${topY + 2}" fill="${color}"/><rect x="82" y="${botY + 2}" width="32" height="5" rx="2" fill="rgba(250,204,21,0.55)"/>` : ''}
          <text x="120" y="168" font-size="10.5" font-weight="800" fill="#e2e8f0" text-anchor="middle">Kellgren–Lawrence: Độ ${grade} (khe khớp ~${gap}px)</text>
        </svg>
        <div class="mini-svg-caption">Minh họa độ hẹp khe khớp trong, gai xương bờ khớp và đặc xương dưới sụn.</div>
      </div>
    `;
  }

  function mountKlTool(container, ctx) {
    const ui = global.MedUI;
    const state = { side: 'Phải', rGrade: 2, lGrade: 1 };

    function render() {
      const rObj = GRADES[state.rGrade];
      const lObj = GRADES[state.lGrade];
      const cur = state.side === 'Phải' ? rObj : lObj;

      ctx.setLivePill(
        `<span style="color:${ui.tierColorVar(rObj.tier)};">Gối P: Độ ${rObj.v}</span>` +
        `<span style="color:var(--text-muted);font-weight:500;">•</span>` +
        `<span style="color:${ui.tierColorVar(lObj.tier)};">T: Độ ${lObj.v}</span>`
      );

      const report = [
        `PHÂN ĐỘ THOÁI HÓA KHỚP GỐI TRÊN X-QUANG (KELLGREN–LAWRENCE)`,
        `- Khớp gối Phải (P): ${rObj.label} — ${rObj.desc}`,
        `- Khớp gối Trái (T): ${lObj.label} — ${lObj.desc}`
      ].join('\n');

      container.innerHTML = `
        <div class="tool-subtabs" role="tablist">
          <button type="button" class="subtab-btn ${state.side === 'Phải' ? 'active' : ''}" data-klside="Phải">Khớp gối Phải (Độ ${rObj.v})</button>
          <button type="button" class="subtab-btn ${state.side === 'Trái' ? 'active' : ''}" data-klside="Trái">Khớp gối Trái (Độ ${lObj.v})</button>
        </div>

        <div class="tool-grid">
          <div class="tool-main-col">
            <section class="card">
              <div class="card-header"><h2 class="card-title">Chọn phân độ Kellgren–Lawrence (Khớp gối ${state.side})</h2></div>
              <div class="form-section">
                <div class="check-list">
                  ${GRADES.map((g) => `
                    <button type="button" class="option-card ${cur.v === g.v ? 'is-selected' : ''}" data-klg="${g.v}">
                      <span class="option-card-head">
                        <span class="option-card-title">${ui.esc(g.label)}</span>
                        <span class="pt-badge" style="color:${ui.tierColorVar(g.tier)};">Độ ${g.v}</span>
                      </span>
                      <span class="option-card-sub">${ui.esc(g.desc)}</span>
                    </button>`).join('')}
                </div>
              </div>
            </section>
          </div>
          <aside class="summary-column">
            ${ui.renderResultHero({
              title: `Khớp gối ${state.side}`,
              bigText: `KL Độ ${cur.v}`,
              subText: cur.desc,
              tier: cur.tier,
              metrics: [
                { label: 'Gối Phải (P)', value: `Độ ${rObj.v}`, color: ui.tierColorVar(rObj.tier) },
                { label: 'Gối Trái (T)', value: `Độ ${lObj.v}`, color: ui.tierColorVar(lObj.tier) }
              ]
            })}
            ${renderKneeSVG(cur.v)}
            ${ui.renderReportCard({ idPrefix: 'kl', text: report })}
          </aside>
        </div>

        <section class="card reference-section">
          <div class="tabs-bar" role="tablist"><button type="button" class="tab-btn active" data-tab="refs" role="tab">Tài liệu tham khảo</button></div>
          <div class="tab-panel active" data-panel="refs">
            <ol class="ref-list"><li>Kellgren JH, Lawrence JS. Radiological assessment of osteo-arthrosis. <em>Ann Rheum Dis</em>. 1957;16(4):494–502.</li></ol>
          </div>
        </section>
      `;

      container.querySelectorAll('[data-klside]').forEach((b) => b.addEventListener('click', () => { state.side = b.getAttribute('data-klside'); render(); }));
      container.querySelectorAll('[data-klg]').forEach((b) => b.addEventListener('click', () => {
        const v = Number(b.getAttribute('data-klg'));
        if (state.side === 'Phải') state.rGrade = v;
        else state.lGrade = v;
        render();
      }));
      ui.bindReportCard(container, 'kl', ctx, 'Đã sao chép kết quả Kellgren–Lawrence');
      ui.bindTabs(container);
    }

    render();
  }

  global.MedTools.register({
    id: 'kellgren-lawrence',
    name: 'Kellgren–Lawrence (Thoái hóa khớp gối X-quang)',
    shortName: 'Kellgren–Lawrence',
    category: 'Cơ xương khớp (MSK)',
    description: 'Độ 0–4 độc lập 2 khớp gối Phải / Trái',
    modalities: ['X-Ray'],
    keywords: ['kellgren', 'lawrence', 'thoai hoa khop goi', 'x-quang', 'xray', 'oa'],
    status: 'ready',
    mount: mountKlTool
  });
})(window);
