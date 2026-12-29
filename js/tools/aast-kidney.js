/**
 * Thang phân độ chấn thương THẬN theo AAST (Cập nhật 2018)
 */
(function (global) {
  'use strict';

  const FINDINGS = [
    { id: 'k1_cont', group: 'Tụ máu / Đụng dập', label: 'Đụng dập nhu mô thận không có đường rách', grade: 1 },
    { id: 'k1_sub', group: 'Tụ máu / Đụng dập', label: 'Tụ máu dưới bao không lan rộng, không chảy máu đang diễn tiến', grade: 1 },
    { id: 'k2_peri', group: 'Tụ máu / Đụng dập', label: 'Tụ máu quanh thận khu trú trong cân Gerota', grade: 2 },
    { id: 'k2_lac', group: 'Đường rách nhu mô', label: 'Rách nhu mô nông ≤ 1 cm (chưa phạm hệ thống bài xuất)', grade: 2 },
    { id: 'k3_lac', group: 'Đường rách nhu mô', label: 'Rách nhu mô sâu > 1 cm (chưa thoát thuốc đường bài xuất)', grade: 3 },
    { id: 'k3_vasc', group: 'Tổn thương mạch máu & Bài xuất (Cập nhật 2018)', label: 'Tổn thương mạch máu khu trú (giả phình / rò ĐTM) hoặc chảy máu KHU TRÚ trong cân Gerota', grade: 3, danger: true },
    { id: 'k4_coll', group: 'Tổn thương mạch máu & Bài xuất (Cập nhật 2018)', label: 'Rách phạm hệ thống bài xuất có THOÁT THUỐC CẢN QUANG đường niệu (thì muộn)', grade: 4, danger: true },
    { id: 'k4_upj', group: 'Tổn thương mạch máu & Bài xuất (Cập nhật 2018)', label: 'Rách bể thận và/hoặc đứt rời hoàn toàn khúc nối bể thận – niệu quản (UPJ)', grade: 4, danger: true },
    { id: 'k4_bleed', group: 'Tổn thương mạch máu & Bài xuất (Cập nhật 2018)', label: 'Chảy máu đang diễn tiến VƯỢT RA NGOÀI cân Gerota (vào sau phúc mạc/phúc mạc)', grade: 4, danger: true },
    { id: 'k4_seg', group: 'Tổn thương mạch máu & Bài xuất (Cập nhật 2018)', label: 'Tổn thương động/tĩnh mạch phân thùy hoặc nhồi máu thận (phân thùy/toàn bộ) do huyết khối', grade: 4, danger: true },
    { id: 'k5_hilar', group: 'Tổn thương tối nặng (Độ V)', label: 'Rách/đứt rời động mạch hoặc tĩnh mạch thận CHÍNH tại cuống thận', grade: 5, danger: true },
    { id: 'k5_devasc', group: 'Tổn thương tối nặng (Độ V)', label: 'Thận mất tưới máu hoàn toàn KÈM chảy máu đang diễn tiến', grade: 5, danger: true },
    { id: 'k5_shat', group: 'Tổn thương tối nặng (Độ V)', label: 'Vỡ nát hoàn toàn thận (Shattered kidney)', grade: 5, danger: true }
  ];

  const ROMAN = { 0: 'Chưa tổn thương', 1: 'Độ I', 2: 'Độ II', 3: 'Độ III', 4: 'Độ IV', 5: 'Độ V' };

  function getMeta(grade) {
    if (grade === 0) return { tier: 'neutral', mgmt: 'Chọn một hoặc nhiều dấu hiệu trên CT thận đa thì (động mạch, tĩnh mạch cửa & thì bài xuất muộn).' };
    if (grade <= 2) return { tier: 'good', mgmt: 'Tổn thương nhẹ: Điều trị bảo tồn không phẫu thuật (NOM), theo dõi huyết động & nước tiểu.' };
    if (grade === 3) return { tier: 'mod', mgmt: 'Tổn thương trung bình: Theo dõi sát; cân nhắc nút mạch (angioembolization) nếu có giả phình hoặc thoát mạch khu trú.' };
    if (grade === 4) return { tier: 'large', mgmt: 'Tổn thương nặng: Đánh giá dẫn lưu JJ/mở thận ra da nếu rò nước tiểu; nút mạch nếu chảy máu vượt cân Gerota (huyết động ổn định) hoặc phẫu thuật.' };
    return { tier: 'severe', mgmt: 'Tổn thương nguy kịch (Độ V): Hội chẩn ngoại Tiết niệu & điện quang can thiệp tối khẩn theo huyết động.' };
  }

  function renderKidneySVG(grade) {
    const color = grade === 0 ? '#38bdf8' : grade <= 2 ? '#22c55e' : grade === 3 ? '#f59e0b' : grade === 4 ? '#f97316' : '#ef4444';
    return `
      <div class="mini-svg-card">
        <svg viewBox="0 0 240 170" xmlns="http://www.w3.org/2000/svg" aria-label="Sơ đồ minh họa chấn thương thận AAST 2018">
          <!-- Gerota fascia outline -->
          <ellipse cx="118" cy="84" rx="82" ry="64" fill="none" stroke="rgba(148,163,184,0.38)" stroke-width="1.6" stroke-dasharray="5 3"/>
          <text x="192" y="34" font-size="8.5" fill="#94a3b8" text-anchor="end">Cân Gerota</text>
          <!-- Kidney outline -->
          <path d="M 105,36 C 65,36 52,66 56,92 C 60,122 86,136 112,130 C 130,126 126,104 118,98 C 110,92 110,76 118,70 C 128,62 128,36 105,36 Z" fill="rgba(56,189,248,0.14)" stroke="${color}" stroke-width="2.5"/>
          <!-- Collecting system / Ureter -->
          <path d="M 112,78 C 126,80 144,86 154,108 L 160,148" fill="none" stroke="#facc15" stroke-width="3" stroke-linecap="round"/>
          <!-- Laceration line -->
          ${grade >= 2 ? `<line x1="60" y1="68" x2="${grade === 2 ? 78 : grade === 3 ? 96 : 114}" y2="78" stroke="${color}" stroke-width="${grade >= 4 ? 4 : 3}" stroke-linecap="round"/>` : ''}
          <!-- Extravasation / active bleeding -->
          ${grade === 3 ? `<circle cx="96" cy="82" r="8" fill="rgba(239,68,68,0.5)" stroke="#ef4444" stroke-width="1.8"/>` : ''}
          ${grade >= 4 ? `<circle cx="152" cy="82" r="9" fill="rgba(239,68,68,0.6)" stroke="#ef4444" stroke-width="2"/><text x="152" y="85" font-size="7.5" font-weight="800" fill="#fff" text-anchor="middle">MB</text>` : ''}
          <text x="118" y="162" font-size="10.5" font-weight="700" fill="#cbd5e1" text-anchor="middle">AAST Thận (2018): ${ROMAN[grade]}</text>
        </svg>
      </div>
    `;
  }

  function mountAastKidneyTool(container, ctx) {
    const ui = global.MedUI;
    const state = {
      selected: new Set(),
      bilateral: false,
      side: 'Phải'
    };

    function render() {
      let maxG = 0;
      const picked = [];
      FINDINGS.forEach((f) => {
        if (state.selected.has(f.id)) {
          picked.push(f);
          if (f.grade > maxG) maxG = f.grade;
        }
      });
      let upgraded = false;
      if (state.bilateral && maxG > 0 && maxG < 3) {
        maxG = Math.min(3, maxG + 1);
        upgraded = true;
      }
      const meta = getMeta(maxG);
      ctx.setLivePill(`<span style="color:${ui.tierColorVar(meta.tier)};">Thận AAST: ${maxG ? ROMAN[maxG] : '—'}</span>`);

      const report = [
        `PHÂN ĐỘ CHẤN THƯƠNG THẬN THEO AAST (CẬP NHẬT 2018)`,
        `- Bên tổn thương: ${state.bilateral ? 'Hai bên (+1 độ, tối đa độ III)' : 'Thận ' + state.side}`,
        `- Kết luận: ${ROMAN[maxG]}${upgraded ? ' (đã tăng +1 độ do tổn thương 2 bên)' : ''}`,
        picked.length ? `- Các tiêu chí ghi nhận:\n${picked.map((p) => `  + [Độ ${p.grade}] ${p.label}`).join('\n')}` : '- Chưa chọn dấu hiệu tổn thương.',
        `- Định hướng xử trí: ${meta.mgmt}`
      ].join('\n');

      const groups = new Map();
      FINDINGS.forEach((f) => {
        if (!groups.has(f.group)) groups.set(f.group, []);
        groups.get(f.group).push(f);
      });

      container.innerHTML = `
        <div class="tool-grid">
          <div class="tool-main-col">
            <section class="card">
              <div class="card-header">
                <h2 class="card-title">Phân độ chấn thương THẬN (AAST 2018)</h2>
                <div class="toolbar-group">
                  <div class="segmented">
                    <button type="button" data-kside="Phải" class="${state.side === 'Phải' ? 'active' : ''}">Phải</button>
                    <button type="button" data-kside="Trái" class="${state.side === 'Trái' ? 'active' : ''}">Trái</button>
                  </div>
                  <button type="button" id="akResetBtn" class="btn btn-danger-soft btn-sm">Làm lại</button>
                </div>
              </div>
              ${Array.from(groups.entries()).map(([gt, items]) => `
                <div class="form-section">
                  <div class="form-section-title">${ui.esc(gt)}</div>
                  <div class="check-list">
                    ${items.map((f) => {
                      const sel = state.selected.has(f.id);
                      return `
                        <button type="button" class="check-item ${f.danger ? 'is-danger' : ''} ${sel ? 'is-selected' : ''}" data-akid="${f.id}">
                          <span class="check-item-left"><span class="check-box">${sel ? '✓' : ''}</span><span class="check-text-title">${ui.esc(f.label)}</span></span>
                          <span class="pt-badge">${ROMAN[f.grade]}</span>
                        </button>`;
                    }).join('')}
                  </div>
                </div>`).join('')}
              <div class="form-section">
                <button type="button" class="check-item ${state.bilateral ? 'is-selected' : ''}" id="akBilatBtn">
                  <span class="check-item-left"><span class="check-box">${state.bilateral ? '✓' : ''}</span><span class="check-text-title">Tổn thương thận hai bên (tăng thêm +1 độ, tối đa Độ III)</span></span>
                  <span class="pt-badge">+1 (≤ III)</span>
                </button>
              </div>
            </section>
          </div>

          <aside class="summary-column">
            ${ui.renderResultHero({
              title: 'AAST 2018 — Thận',
              bigText: ROMAN[maxG],
              subText: meta.mgmt,
              tier: meta.tier,
              pillText: upgraded ? 'Đã nâng +1 độ' : `${picked.length} tiêu chí`
            })}
            ${renderKidneySVG(maxG)}
            ${ui.renderReportCard({ idPrefix: 'ak', text: report })}
          </aside>
        </div>

        <section class="card reference-section">
          <div class="tabs-bar" role="tablist"><button type="button" class="tab-btn active" data-tab="refs" role="tab">Tài liệu tham khảo</button></div>
          <div class="tab-panel active" data-panel="refs">
            <ol class="ref-list">
              <li>Kozar RA, Crandall M, Shanmuganathan K, et al. Organ injury scaling 2018 update: Spleen, liver, and kidney. <em>J Trauma Acute Care Surg</em>. 2018;85(6):1119–1122.</li>
            </ol>
          </div>
        </section>
      `;

      container.querySelectorAll('[data-akid]').forEach((b) => b.addEventListener('click', () => {
        const id = b.getAttribute('data-akid');
        if (state.selected.has(id)) state.selected.delete(id);
        else state.selected.add(id);
        render();
      }));
      container.querySelectorAll('[data-kside]').forEach((b) => b.addEventListener('click', () => { state.side = b.getAttribute('data-kside'); render(); }));
      container.querySelector('#akBilatBtn').addEventListener('click', () => { state.bilateral = !state.bilateral; render(); });
      container.querySelector('#akResetBtn').addEventListener('click', () => { state.selected.clear(); state.bilateral = false; render(); ctx.showToast('Đã đặt lại AAST Thận'); });
      ui.bindReportCard(container, 'ak', ctx, 'Đã sao chép kết quả AAST Thận');
      ui.bindTabs(container);
    }

    render();
  }

  global.MedTools.register({
    id: 'aast-kidney',
    name: 'Phân độ chấn thương Thận — AAST 2018',
    shortName: 'AAST Thận (2018)',
    category: 'Chấn thương • Cấp cứu',
    description: 'Độ I–V, cân Gerota, đường bài xuất & mạch máu',
    modalities: ['CT'],
    keywords: ['aast', 'chan thuong than', 'kidney', 'renal trauma', 'gerota', '2018'],
    status: 'ready',
    mount: mountAastKidneyTool
  });
})(window);
