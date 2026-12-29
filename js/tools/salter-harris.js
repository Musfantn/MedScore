/**
 * Phân loại gãy sụn tiếp hợp (sụn tăng trưởng) ở trẻ em theo Salter–Harris (Type I – V, mẹo S-A-L-T-R)
 */
(function (global) {
  'use strict';

  const TYPES = [
    { key: 'I', letter: 'S — Slipped', title: 'Loại I — Trượt / gãy ngang qua sụn tiếp hợp', tier: 'good', risk: 'Rất thấp (< 5%)', desc: 'Đường gãy đi hoàn toàn qua lớp sụn tiếp hợp (physis). X-quang có thể bình thường nếu không di lệch!', mgmt: 'Thường điều trị bảo tồn nắn chỉnh kín & bất động bột.' },
    { key: 'II', letter: 'A — Above', title: 'Loại II — Qua sụn tiếp hợp & lên hành xương', tier: 'good', risk: 'Thấp (~10%)', desc: 'Phổ biến nhất (~75%). Đường gãy đi qua sụn tiếp hợp và tách lên một mảnh tam giác hành xương (dấu hiệu Thurston–Holland).', mgmt: 'Đa số nắn chỉnh kín & bó bột; tiên lượng tốt.' },
    { key: 'III', letter: 'L — Lower', title: 'Loại III — Qua sụn tiếp hợp & xuống đầu xương (phạm khớp)', tier: 'mod', risk: 'Trung bình (~10–20%)', desc: 'Đường gãy đi qua sụn tiếp hợp và chạy xuống đầu xương (epiphysis) phạm vào mặt khớp.', mgmt: 'Cần nắn giải phẫu mặt khớp chính xác (thường phẫu thuật kết hợp xương bằng vít/K-wire).' },
    { key: 'IV', letter: 'T — Through', title: 'Loại IV — Xuyên qua hành xương, sụn tiếp hợp & đầu xương', tier: 'large', risk: 'Cao (~30–50%)', desc: 'Đường gãy đi dọc xuyên suốt cả 3 phần: hành xương (metaphysis) → sụn tiếp hợp → đầu xương (epiphysis) phạm mặt khớp.', mgmt: 'Gần như luôn cần phẫu thuật mổ mở nắn chỉnh giải phẫu & cố định vững.' },
    { key: 'V', letter: 'R — Rammed / Crushed', title: 'Loại V — Chèn ép / nghiền nát sụn tiếp hợp', tier: 'severe', risk: 'Rất cao (> 50%)', desc: 'Lực nén dọc trục nghiền nát sụn tiếp hợp; X-quang ban đầu rất kín đáo, thường phát hiện muộn khi lệch trục / ngừng phát triển chi.', mgmt: 'Theo dõi sát phát triển xương dài hạn; nguy cơ dính sụn tiếp hợp (growth arrest) cao.' }
  ];

  function renderPhysisSVG(typeKey) {
    const color = typeKey === 'I' || typeKey === 'II' ? '#22c55e' : typeKey === 'III' ? '#f59e0b' : typeKey === 'IV' ? '#f97316' : '#ef4444';
    let fx = '';
    if (typeKey === 'I') fx = `<line x1="68" y1="112" x2="172" y2="112" stroke="${color}" stroke-width="4" stroke-linecap="round"/>`;
    if (typeKey === 'II') fx = `<path d="M 68,112 L 136,112 L 160,64" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
    if (typeKey === 'III') fx = `<path d="M 68,112 L 122,112 L 122,158" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
    if (typeKey === 'IV') fx = `<line x1="136" y1="54" x2="112" y2="158" stroke="${color}" stroke-width="4" stroke-linecap="round"/>`;
    if (typeKey === 'V') fx = `<rect x="74" y="106" width="92" height="12" fill="rgba(239,68,68,0.55)"/><line x1="120" y1="30" x2="120" y2="86" stroke="#ef4444" stroke-width="3"/><polygon points="112,82 128,82 120,96" fill="#ef4444"/>`;

    return `
      <div class="mini-svg-card">
        <svg viewBox="0 0 240 190" xmlns="http://www.w3.org/2000/svg" aria-label="Sơ đồ Salter-Harris loại ${typeKey}">
          <!-- Metaphysis -->
          <path d="M 84,26 L 156,26 L 168,104 L 72,104 Z" fill="rgba(226,232,240,0.14)" stroke="#94a3b8" stroke-width="1.8"/>
          <!-- Physis (Growth plate) -->
          <rect x="72" y="104" width="96" height="16" rx="4" fill="rgba(56,189,248,0.2)" stroke="#38bdf8" stroke-width="1.6"/>
          <!-- Epiphysis -->
          <path d="M 72,120 L 168,120 C 172,150 152,162 120,160 C 88,162 68,150 72,120 Z" fill="rgba(226,232,240,0.18)" stroke="#94a3b8" stroke-width="1.8"/>
          ${fx}
          <text x="195" y="70" font-size="8.5" fill="#94a3b8">Hành xương</text>
          <text x="195" y="115" font-size="8.5" fill="#38bdf8">Sụn TH</text>
          <text x="195" y="145" font-size="8.5" fill="#94a3b8">Đầu xương</text>
          <text x="120" y="182" font-size="11" font-weight="800" fill="${color}" text-anchor="middle">Salter–Harris Loại ${typeKey}</text>
        </svg>
      </div>
    `;
  }

  function mountShTool(container, ctx) {
    const ui = global.MedUI;
    const state = { type: 'II', bone: 'Đầu xa xương quay' };

    function render() {
      const tObj = TYPES.find((t) => t.key === state.type) || TYPES[1];
      ctx.setLivePill(`<span style="color:${ui.tierColorVar(tObj.tier)};">Salter–Harris ${tObj.key}</span><span style="color:var(--text-muted);font-weight:500;">• ${tObj.letter.split('—')[0].trim()}</span>`);

      const report = [
        `PHÂN LOẠI GÃY SỤN TIẾP HỢP TRẺ EM — SALTER–HARRIS`,
        `- Vị trí: ${state.bone}`,
        `- Phân loại: ${tObj.title} (${tObj.letter})`,
        `- Đặc điểm: ${tObj.desc}`,
        `- Nguy cơ rối loạn tăng trưởng: ${tObj.risk}`,
        `- Định hướng xử trí: ${tObj.mgmt}`
      ].join('\n');

      container.innerHTML = `
        <div class="tool-grid">
          <div class="tool-main-col">
            <section class="card">
              <div class="card-header">
                <h2 class="card-title">Salter–Harris (Mẹo nhớ: S–A–L–T–R)</h2>
                <div class="num-field-wrap" style="max-width:210px;">
                  <input id="shBone" type="text" placeholder="Vị trí xương..." value="${ui.esc(state.bone)}" style="font-size:12.5px;padding:5px 9px;" />
                </div>
              </div>
              <div class="form-section">
                <div class="check-list">
                  ${TYPES.map((t) => `
                    <button type="button" class="option-card ${state.type === t.key ? 'is-selected' : ''}" data-sh="${t.key}">
                      <span class="option-card-head">
                        <span class="option-card-title">${ui.esc(t.title)}</span>
                        <span class="pt-badge" style="color:${ui.tierColorVar(t.tier)};">${ui.esc(t.letter)}</span>
                      </span>
                      <span class="option-card-sub">${ui.esc(t.desc)}</span>
                    </button>`).join('')}
                </div>
              </div>
            </section>
          </div>
          <aside class="summary-column">
            ${ui.renderResultHero({
              title: 'Phân loại Salter–Harris',
              bigText: `Loại ${tObj.key}`,
              subText: `${tObj.letter} — ${tObj.mgmt}`,
              tier: tObj.tier,
              pillText: `Rối loạn tăng trưởng: ${tObj.risk}`
            })}
            ${renderPhysisSVG(tObj.key)}
            ${ui.renderReportCard({ idPrefix: 'sh', text: report })}
          </aside>
        </div>

        <section class="card reference-section">
          <div class="tabs-bar" role="tablist"><button type="button" class="tab-btn active" data-tab="refs" role="tab">Tài liệu tham khảo</button></div>
          <div class="tab-panel active" data-panel="refs">
            <ol class="ref-list"><li>Salter RB, Harris WR. Injuries involving the epiphyseal plate. <em>J Bone Joint Surg Am</em>. 1963;45:587–622.</li></ol>
          </div>
        </section>
      `;

      container.querySelectorAll('[data-sh]').forEach((b) => b.addEventListener('click', () => { state.type = b.getAttribute('data-sh'); render(); }));
      const bEl = container.querySelector('#shBone');
      if (bEl) bEl.addEventListener('input', () => { state.bone = bEl.value; });
      ui.bindReportCard(container, 'sh', ctx, 'Đã sao chép kết quả Salter–Harris');
      ui.bindTabs(container);
    }

    render();
  }

  global.MedTools.register({
    id: 'salter-harris',
    name: 'Salter–Harris (Gãy sụn tiếp hợp trẻ em)',
    shortName: 'Salter–Harris (Nhi)',
    category: 'Cơ xương khớp (MSK)',
    description: 'Loại I–V • Mẹo nhớ S–A–L–T–R & sơ đồ sụn TH',
    modalities: ['X-Ray'],
    keywords: ['salter', 'harris', 'sun tiep hop', 'tre em', 'nhi khoa', 'x-quang', 'saltr'],
    status: 'ready',
    mount: mountShTool
  });
})(window);
