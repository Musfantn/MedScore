/**
 * Đánh giá MRI cột sống thắt lưng: Pfirrmann (Thoái hóa đĩa đệm I–V) & MSU Classification (Thoát vị đĩa đệm 1–3 × A–C)
 */
(function (global) {
  'use strict';

  const PFIRRMANN = [
    { v: 'I', tier: 'good', label: 'Độ I — Bình thường', desc: 'Cấu trúc đồng nhất, T2W trắng sáng, phân biệt rõ nhân nhầy & vòng xơ, chiều cao bình thường.' },
    { v: 'II', tier: 'good', label: 'Độ II — Thoái hóa rất nhẹ', desc: 'Không đồng nhất (± dải ngang), T2W vẫn trắng sáng, còn phân biệt nhân–vòng xơ, chiều cao bình thường.' },
    { v: 'III', tier: 'mod', label: 'Độ III — Thoái hóa vừa', desc: 'Tín hiệu T2W xám trung gian, mờ ranh giới nhân nhầy – vòng xơ, chiều cao bình thường đến giảm nhẹ.' },
    { v: 'IV', tier: 'large', label: 'Độ IV — Thoái hóa nặng', desc: 'Tín hiệu T2W xám đen đến đen, mất ranh giới nhân – vòng xơ, chiều cao bình thường đến giảm vừa.' },
    { v: 'V', tier: 'severe', label: 'Độ V — Thoái hóa rất nặng (xẹp đĩa)', desc: 'Tín hiệu T2W đen hoàn toàn, mất phân biệt nhân – vòng xơ, xẹp hẹp rõ khe đĩa đệm.' }
  ];

  const MSU_SIZES = [
    { v: '1', label: 'Kích thước 1 (Nhỏ)', desc: 'Chiếm ≤ 50% khoảng cách từ bờ sau thân đốt tới đường liên khớp mấu (intra-facet line) / ít chèn ép ống sống.' },
    { v: '2', label: 'Kích thước 2 (Trung bình)', desc: 'Vượt quá 50% khoảng cách tới đường liên khớp mấu (gây hẹp đáng kể ngách bên/ống sống).' },
    { v: '3', label: 'Kích thước 3 (Lớn)', desc: 'Chạm hoặc vượt ra sau đường liên khớp mấu (chèn ép nặng chùm đuôi ngựa / rễ thần kinh).' }
  ];

  const MSU_ZONES = [
    { v: 'A', label: 'Vùng A (Trung tâm / Cạnh trung tâm)', desc: 'Nằm trong khoang trung tâm ống sống.' },
    { v: 'B', label: 'Vùng B (Ngách bên / Cận lỗ liên hợp)', desc: 'Gây chèn ép trực tiếp rễ thần kinh đi qua ngách bên.' },
    { v: 'AB', label: 'Vùng AB (Giao thoa A & B)', desc: 'Lan rộng cả trung tâm lẫn ngách bên.' },
    { v: 'C', label: 'Vùng C (Lỗ liên hợp / Ngoài lỗ liên hợp)', desc: 'Vượt ngoài bờ trong khớp mấu vào lỗ liên hợp (chèn ép rễ thoát ra).' }
  ];

  function renderSpineAxialSVG(size, zone) {
    const extY = size === '1' ? 106 : size === '2' ? 122 : 138;
    const herniX = zone === 'A' ? 120 : zone === 'AB' ? 138 : zone === 'B' ? 150 : 172;
    const color = size === '1' ? '#f59e0b' : size === '2' ? '#f97316' : '#ef4444';
    return `
      <div class="mini-svg-card">
        <svg viewBox="0 0 240 175" xmlns="http://www.w3.org/2000/svg" aria-label="Sơ đồ phân vùng MSU ${size}-${zone}">
          <!-- Vertebral body / disc -->
          <ellipse cx="120" cy="64" rx="58" ry="30" fill="rgba(226,232,240,0.16)" stroke="#94a3b8" stroke-width="2"/>
          <!-- Spinal canal outline -->
          <path d="M 80,90 C 78,128 96,144 120,144 C 144,144 162,128 160,90" fill="rgba(56,189,248,0.1)" stroke="#38bdf8" stroke-width="1.6"/>
          <!-- Intra-facet line -->
          <line x1="60" y1="130" x2="180" y2="130" stroke="rgba(250,204,21,0.7)" stroke-width="1.4" stroke-dasharray="4 3"/>
          <text x="58" y="133" font-size="7.5" fill="#facc15" text-anchor="end">Liên mấu</text>

          <!-- Clickable zone strips -->
          <rect data-msuz="A" style="cursor:pointer;" x="102" y="92" width="36" height="44" fill="${zone === 'A' || zone === 'AB' ? 'rgba(56,189,248,0.22)' : 'transparent'}" stroke="rgba(148,163,184,0.25)"/>
          <rect data-msuz="B" style="cursor:pointer;" x="138" y="92" width="24" height="44" fill="${zone === 'B' || zone === 'AB' ? 'rgba(56,189,248,0.22)' : 'transparent'}" stroke="rgba(148,163,184,0.25)"/>
          <rect data-msuz="C" style="cursor:pointer;" x="162" y="92" width="24" height="44" fill="${zone === 'C' ? 'rgba(56,189,248,0.22)' : 'transparent'}" stroke="rgba(148,163,184,0.25)"/>

          <!-- Herniation bulge -->
          <ellipse cx="${herniX}" cy="${(90 + extY) / 2}" rx="16" ry="${Math.max(10, (extY - 82) / 2)}" fill="${color}" fill-opacity="0.6" stroke="${color}" stroke-width="2"/>

          <text x="120" y="102" font-size="8.5" font-weight="700" fill="#cbd5e1" text-anchor="middle" pointer-events="none">A</text>
          <text x="150" y="102" font-size="8.5" font-weight="700" fill="#cbd5e1" text-anchor="middle" pointer-events="none">B</text>
          <text x="174" y="102" font-size="8.5" font-weight="700" fill="#cbd5e1" text-anchor="middle" pointer-events="none">C</text>
          <text x="120" y="166" font-size="11" font-weight="800" fill="${color}" text-anchor="middle">MSU: ${size}-${zone}</text>
        </svg>
        <div class="mini-svg-caption">Nhấp vùng <strong>A</strong> (trung tâm), <strong>B</strong> (ngách bên), <strong>C</strong> (lỗ liên hợp) • Đường vàng: đường liên khớp mấu</div>
      </div>
    `;
  }

  function mountSpineTool(container, ctx) {
    const ui = global.MedUI;
    const state = {
      level: 'L4–L5',
      side: 'Phải',
      pfirrmann: 'III',
      size: '2',
      zone: 'B'
    };

    function render() {
      const pObj = PFIRRMANN.find((p) => p.v === state.pfirrmann) || PFIRRMANN[2];
      const sObj = MSU_SIZES.find((s) => s.v === state.size) || MSU_SIZES[1];
      const zObj = MSU_ZONES.find((z) => z.v === state.zone) || MSU_ZONES[1];
      const msuTier = state.size === '1' ? 'mod' : state.size === '2' ? 'large' : 'severe';

      ctx.setLivePill(`<span style="color:${ui.tierColorVar(pObj.tier)};">${state.level}</span><span style="color:var(--text-muted);font-weight:500;">• Pfirrmann ${pObj.v} • MSU ${state.size}-${state.zone}</span>`);

      const report = [
        `ĐÁNH GIÁ ĐĨA ĐỆM CỘT SỐNG THẮT LƯNG TRÊN MRI — TẦNG ${state.level}`,
        `- Thoái hóa đĩa đệm (Pfirrmann, Sagittal T2W): ${pObj.label} (${pObj.desc})`,
        `- Thoát vị đĩa đệm (MSU Classification, Axial T2W): ${state.size}-${state.zone}${state.zone !== 'A' ? ' bên ' + state.side : ''}`,
        `  + Mức độ: ${sObj.label}`,
        `  + Vị trí: ${zObj.label}`
      ].join('\n');

      container.innerHTML = `
        <div class="tool-grid">
          <div class="tool-main-col">
            <section class="card">
              <div class="card-header">
                <h2 class="card-title">Đĩa đệm cột sống thắt lưng (Pfirrmann &amp; MSU)</h2>
                <div class="segmented">
                  ${['L1–L2','L2–L3','L3–L4','L4–L5','L5–S1'].map((lv) => `<button type="button" data-slv="${lv}" class="${state.level === lv ? 'active' : ''}">${lv}</button>`).join('')}
                </div>
              </div>

              <div class="form-section">
                <div class="form-section-title">1. Thoái hóa đĩa đệm — Pfirrmann (Sagittal T2W)</div>
                <div class="check-list">
                  ${PFIRRMANN.map((p) => `
                    <button type="button" class="option-card ${state.pfirrmann === p.v ? 'is-selected' : ''}" data-pf="${p.v}">
                      <span class="option-card-head"><span class="option-card-title">${ui.esc(p.label)}</span><span class="pt-badge" style="color:${ui.tierColorVar(p.tier)};">Độ ${p.v}</span></span>
                      <span class="option-card-sub">${ui.esc(p.desc)}</span>
                    </button>`).join('')}
                </div>
              </div>

              <div class="form-section">
                <div class="form-section-title">2. Kích thước thoát vị — MSU (1 – 2 – 3)</div>
                <div class="option-grid">
                  ${MSU_SIZES.map((s) => `
                    <button type="button" class="option-card ${state.size === s.v ? 'is-selected' : ''}" data-msus="${s.v}">
                      <span class="option-card-title">${ui.esc(s.label)}</span>
                      <span class="option-card-sub">${ui.esc(s.desc)}</span>
                    </button>`).join('')}
                </div>
              </div>

              <div class="form-section">
                <div class="form-section-title">
                  <span>3. Vị trí thoát vị — MSU (A – B – AB – C)</span>
                  <div class="segmented">
                    ${['Phải', 'Giữa', 'Trái'].map((sd) => `<button type="button" data-sside="${sd}" class="${state.side === sd ? 'active' : ''}">${sd}</button>`).join('')}
                  </div>
                </div>
                <div class="option-grid">
                  ${MSU_ZONES.map((z) => `
                    <button type="button" class="option-card ${state.zone === z.v ? 'is-selected' : ''}" data-msuz="${z.v}">
                      <span class="option-card-title">${ui.esc(z.label)}</span>
                      <span class="option-card-sub">${ui.esc(z.desc)}</span>
                    </button>`).join('')}
                </div>
              </div>
            </section>
          </div>
          <aside class="summary-column">
            <div class="dual-score-grid">
              ${ui.renderResultHero({
                title: `Pfirrmann (${state.level})`,
                bigText: `Độ ${pObj.v}`,
                subText: pObj.label.split('—')[1].trim(),
                tier: pObj.tier
              })}
              ${ui.renderResultHero({
                title: `MSU (${state.level})`,
                bigText: `${state.size}-${state.zone}`,
                subText: state.zone === 'A' ? 'Trung tâm' : `Bên ${state.side}`,
                tier: msuTier
              })}
            </div>
            ${renderSpineAxialSVG(state.size, state.zone)}
            ${ui.renderReportCard({ idPrefix: 'sp', text: report })}
          </aside>
        </div>

        <section class="card reference-section">
          <div class="tabs-bar" role="tablist"><button type="button" class="tab-btn active" data-tab="refs" role="tab">Tài liệu tham khảo</button></div>
          <div class="tab-panel active" data-panel="refs">
            <ol class="ref-list">
              <li>Pfirrmann CW, Metzdorf A, Zanetti M, Hodler J, Boos N. Magnetic resonance classification of lumbar intervertebral disc degeneration. <em>Spine</em>. 2001;26(17):1873–1878.</li>
              <li>Mysliwiec LW, Cholewicki J, Winkelpleck MD, Eis GP. MSU classification for herniated lumbar discs on MRI. <em>Eur Spine J</em>. 2010;19(7):1087–1093.</li>
            </ol>
          </div>
        </section>
      `;

      container.querySelectorAll('[data-slv]').forEach((b) => b.addEventListener('click', () => { state.level = b.getAttribute('data-slv'); render(); }));
      container.querySelectorAll('[data-sside]').forEach((b) => b.addEventListener('click', () => { state.side = b.getAttribute('data-sside'); render(); }));
      container.querySelectorAll('[data-pf]').forEach((b) => b.addEventListener('click', () => { state.pfirrmann = b.getAttribute('data-pf'); render(); }));
      container.querySelectorAll('[data-msus]').forEach((b) => b.addEventListener('click', () => { state.size = b.getAttribute('data-msus'); render(); }));
      container.querySelectorAll('[data-msuz]').forEach((b) => b.addEventListener('click', () => { state.zone = b.getAttribute('data-msuz'); render(); }));
      ui.bindReportCard(container, 'sp', ctx, 'Đã sao chép kết quả MRI cột sống');
      ui.bindTabs(container);
    }

    render();
  }

  global.MedTools.register({
    id: 'spine-mri',
    name: 'MRI Cột sống (Pfirrmann & MSU thoát vị đĩa đệm)',
    shortName: 'Pfirrmann & MSU',
    category: 'Cơ xương khớp (MSK)',
    description: 'Thoái hóa đĩa đệm I–V & vị trí thoát vị 1–3 × A–C',
    modalities: ['MRI'],
    keywords: ['pfirrmann', 'msu', 'thoat vi dia dem', 'cot song that lung', 'mri', 'spine'],
    status: 'ready',
    mount: mountSpineTool
  });
})(window);
