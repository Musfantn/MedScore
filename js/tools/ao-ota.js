/**
 * Phân loại gãy xương dài theo AO/OTA (Cập nhật 2018)
 * Ghi chú: Bản 2018 tách riêng Xương quay (2R) / Xương trụ (2U) và Xương chày (4) / Xương mác (4F).
 */
(function (global) {
  'use strict';

  const BONES = [
    { code: '1', nameVi: 'Xương cánh tay', nameEn: 'Humerus', hasMalleolar: false },
    { code: '2R', nameVi: 'Xương quay', nameEn: 'Radius', hasMalleolar: false },
    { code: '2U', nameVi: 'Xương trụ', nameEn: 'Ulna', hasMalleolar: false },
    { code: '3', nameVi: 'Xương đùi', nameEn: 'Femur', hasMalleolar: false },
    { code: '4', nameVi: 'Xương chày', nameEn: 'Tibia', hasMalleolar: true },
    { code: '4F', nameVi: 'Xương mác', nameEn: 'Fibula', hasMalleolar: false }
  ];

  const SEGMENTS = [
    { code: '1', nameVi: 'Đầu gần', nameEn: 'Proximal end segment' },
    { code: '2', nameVi: 'Thân xương', nameEn: 'Diaphyseal segment' },
    { code: '3', nameVi: 'Đầu xa', nameEn: 'Distal end segment' }
  ];

  const MALLEOLAR_SEGMENT = { code: '4', nameVi: 'Mắt cá / Cổ chân (44)', nameEn: 'Malleolar segment' };

  const END_TYPES = {
    A: {
      nameVi: 'Ngoài khớp (Extra-articular)',
      desc: 'Đường gãy không phạm vào mặt khớp (ngoài bao / hành xương).',
      groups: [
        { code: '1', label: 'A1 — Giật mảnh / lồi củ đơn thuần', desc: 'Gãy giật mấu/lồi củ hoặc gãy đơn giản ngoài khớp.' },
        { code: '2', label: 'A2 — Gãy hành xương đơn giản', desc: 'Đường gãy đơn giản qua vùng hành xương.' },
        { code: '3', label: 'A3 — Gãy hành xương đa mảnh / có mảnh chêm', desc: 'Vùng hành xương nhiều mảnh hoặc gãy gập góc/chêm.' }
      ]
    },
    B: {
      nameVi: 'Bán phần mặt khớp (Partial articular)',
      desc: 'Một phần mặt khớp vẫn liên tục với thân xương.',
      groups: [
        { code: '1', label: 'B1 — Tách mặt khớp đơn thuần (Split)', desc: 'Mảnh mặt khớp tách dọc nhưng không lún nhiều.' },
        { code: '2', label: 'B2 — Lún mặt khớp đơn thuần (Depression)', desc: 'Lún mặt khớp khu trú.' },
        { code: '3', label: 'B3 — Tách kèm lún / đa mảnh (Split-depression)', desc: 'Vừa tách vừa lún mặt khớp hoặc mảnh khớp trán.' }
      ]
    },
    C: {
      nameVi: 'Toàn phần mặt khớp (Complete articular)',
      desc: 'Toàn bộ mặt khớp tách rời khỏi vùng hành xương và thân xương.',
      groups: [
        { code: '1', label: 'C1 — Mặt khớp đơn giản, hành xương đơn giản', desc: 'Tách rời khớp hoàn toàn nhưng cả hai vùng ít mảnh.' },
        { code: '2', label: 'C2 — Mặt khớp đơn giản, hành xương đa mảnh', desc: 'Đường khớp gọn nhưng vùng hành xương vỡ nhiều mảnh.' },
        { code: '3', label: 'C3 — Mặt khớp đa mảnh phức tạp', desc: 'Tổn thương mặt khớp nặng nhiều mảnh (± hành xương đa mảnh).' }
      ]
    }
  };

  const DIAPHYSEAL_TYPES = {
    A: {
      nameVi: 'Đơn giản (Simple)',
      desc: 'Chỉ một đường gãy duy nhất giữa 2 đoạn xương chính.',
      groups: [
        { code: '1', label: 'A1 — Gãy xoắn ốc (Spiral)', desc: 'Do lực xoắn, đường gãy xoắn quanh trục xương.' },
        { code: '2', label: 'A2 — Gãy chéo (Oblique ≥ 30°)', desc: 'Góc đường gãy so với đường vuông góc trục ≥ 30°.' },
        { code: '3', label: 'A3 — Gãy ngang (Transverse < 30°)', desc: 'Góc đường gãy < 30° so với mặt phẳng ngang.' }
      ]
    },
    B: {
      nameVi: 'Có mảnh chêm (Wedge)',
      desc: 'Có 1 mảnh chêm trung gian; còn tiếp xúc vỏ xương giữa đoạn gần và xa sau nắn.',
      groups: [
        { code: '2', label: 'B2 — Mảnh chêm nguyên vẹn (Intact wedge)', desc: 'Mảnh chêm hình cánh bướm còn nguyên khối (mã chuẩn AO 2018).' },
        { code: '3', label: 'B3 — Mảnh chêm vỡ vụn (Fragmentary wedge)', desc: 'Mảnh chêm bị vỡ thành nhiều mảnh nhỏ.' }
      ]
    },
    C: {
      nameVi: 'Đa mảnh / phức tạp (Multifragmentary)',
      desc: 'Không còn tiếp xúc vỏ xương giữa đoạn gần và đoạn xa sau nắn.',
      groups: [
        { code: '2', label: 'C2 — Gãy hai tầng nguyên vẹn (Intact segmental)', desc: 'Một đoạn thân xương trung gian còn nguyên vẹn (mã chuẩn AO 2018).' },
        { code: '3', label: 'C3 — Gãy phức tạp nhiều mảnh (Fragmentary segmental)', desc: 'Đoạn trung gian vỡ vụn nhiều mảnh phức tạp.' }
      ]
    }
  };

  const MALLEOLAR_TYPES = {
    A: {
      nameVi: 'Dưới dây chằng chày–mác (Infrasyndesmotic / Weber A)',
      desc: 'Đường gãy xương mác nằm dưới mức khớp chày–mác dưới; khớp chày–mác thường vững.',
      groups: [
        { code: '1', label: 'A1 — Đơn độc mắt cá ngoài', desc: 'Gãy đầu xa xương mác dưới khe chày–mác đơn độc.' },
        { code: '2', label: 'A2 — Kèm gãy mắt cá trong', desc: 'Tổn thương cả mắt cá ngoài (dưới dây chằng) và mắt cá trong.' },
        { code: '3', label: 'A3 — Kèm gãy mắt cá trong và sau (3 mắt cá)', desc: 'Phức tạp gồm mắt cá ngoài, trong và bờ sau xương chày.' }
      ]
    },
    B: {
      nameVi: 'Ngang dây chằng chày–mác (Transsyndesmotic / Weber B)',
      desc: 'Đường gãy xương mác chéo ngang mức dây chằng chày–mác dưới.',
      groups: [
        { code: '1', label: 'B1 — Đơn độc xương mác', desc: 'Gãy ngang khe chày–mác chưa rõ tổn thương phía trong.' },
        { code: '2', label: 'B2 — Kèm tổn thương phía trong (mắt cá trong / dây chằng delta)', desc: 'Cần đánh giá độ rộng khoang trong (medial clear space).' },
        { code: '3', label: 'B3 — Kèm phía trong và mắt cá sau (3 mắt cá)', desc: 'Thường mất vững cao.' }
      ]
    },
    C: {
      nameVi: 'Trên dây chằng chày–mác (Suprasyndesmotic / Weber C)',
      desc: 'Đường gãy xương mác nằm trên mức dây chằng chày–mác dưới; gần như luôn rách màng gian cốt / dây chằng chày–mác.',
      groups: [
        { code: '1', label: 'C1 — Gãy đơn giản thân xương mác', desc: 'Gãy thân xương mác đơn giản trên khớp chày–mác.' },
        { code: '2', label: 'C2 — Gãy đa mảnh thân xương mác', desc: 'Đoạn trên dây chằng chày–mác vỡ nhiều mảnh.' },
        { code: '3', label: 'C3 — Gãy cao cổ xương mác (Maisonneuve)', desc: 'Rách màng gian cốt rộng kèm gãy cổ/đầu gần xương mác.' }
      ]
    }
  };

  function getTypeDict(segment) {
    if (segment === '2') return DIAPHYSEAL_TYPES;
    if (segment === '4') return MALLEOLAR_TYPES;
    return END_TYPES;
  }

  function renderBoneSVG(boneCode, segment, type, group) {
    const segY = segment === '1' ? [34, 86] : segment === '2' ? [86, 174] : [174, 224];
    const segColor = type === 'A' ? '#22c55e' : type === 'B' ? '#f59e0b' : '#ef4444';
    const midY = (segY[0] + segY[1]) / 2;

    let fractureLines = '';
    if (segment === '2') {
      if (type === 'A') {
        fractureLines = group === '1'
          ? `<path d="M 105,112 L 135,148" stroke="${segColor}" stroke-width="3.2" stroke-linecap="round"/>`
          : group === '2'
            ? `<path d="M 104,120 L 136,142" stroke="${segColor}" stroke-width="3.2" stroke-linecap="round"/>`
            : `<line x1="103" y1="130" x2="137" y2="130" stroke="${segColor}" stroke-width="3.2" stroke-linecap="round"/>`;
      } else if (type === 'B') {
        fractureLines = `
          <path d="M 103,115 L 137,130 L 103,147" fill="rgba(245,158,11,0.3)" stroke="${segColor}" stroke-width="2.6"/>
          ${group === '3' ? `<line x1="108" y1="130" x2="128" y2="130" stroke="#fef08a" stroke-width="2"/>` : ''}`;
      } else {
        fractureLines = `
          <line x1="102" y1="112" x2="138" y2="118" stroke="${segColor}" stroke-width="2.6"/>
          <line x1="102" y1="142" x2="138" y2="148" stroke="${segColor}" stroke-width="2.6"/>
          ${group === '3' ? `<path d="M 106,116 L 132,144 M 132,118 L 108,144" stroke="#fca5a5" stroke-width="1.8"/>` : ''}`;
      }
    } else if (segment === '4') {
      const yPos = type === 'A' ? 216 : type === 'B' ? 196 : 168;
      fractureLines = `<path d="M 134,${yPos - 5} L 154,${yPos + 6}" stroke="${segColor}" stroke-width="3.2"/>`;
    } else {
      const fy = segment === '1' ? 58 : 202;
      const jointY = segment === '1' ? 35 : 224;
      if (type === 'A') {
        fractureLines = `<line x1="94" y1="${fy + (segment === '1' ? 14 : -14)}" x2="146" y2="${fy + (segment === '1' ? 14 : -14)}" stroke="${segColor}" stroke-width="3"/>`;
      } else if (type === 'B') {
        fractureLines = `<path d="M 120,${jointY} L 120,${fy} L 146,${fy + (segment === '1' ? 16 : -16)}" fill="none" stroke="${segColor}" stroke-width="3"/>`;
      } else {
        fractureLines = `<path d="M 94,${fy} L 146,${fy} M 120,${jointY} L 120,${fy}" fill="none" stroke="${segColor}" stroke-width="3"/>`;
      }
    }

    return `
      <div class="mini-svg-card">
        <svg viewBox="0 0 240 250" xmlns="http://www.w3.org/2000/svg" aria-label="Sơ đồ minh họa phân loại gãy xương AO/OTA">
          <!-- Highlights selected segment -->
          <rect x="64" y="${segY[0]}" width="112" height="${segY[1] - segY[0]}" rx="8" fill="rgba(56,189,248,0.1)" stroke="rgba(56,189,248,0.45)" stroke-dasharray="4 3"/>

          <!-- Stylized long bone silhouette -->
          <path d="M 98,36 C 90,32 88,46 96,58 L 105,86 L 105,174 L 94,202 C 86,214 90,226 102,224 L 138,224 C 150,226 154,214 146,202 L 135,174 L 135,86 L 144,58 C 152,46 150,32 142,36 C 132,30 108,30 98,36 Z" fill="rgba(226,232,240,0.16)" stroke="#cbd5e1" stroke-width="2"/>
          ${segment === '4' ? `<rect x="139" y="150" width="12" height="72" rx="5" fill="rgba(226,232,240,0.14)" stroke="#94a3b8" stroke-width="1.6"/>` : ''}

          <!-- Divider lines between segments -->
          <line x1="60" y1="86" x2="180" y2="86" stroke="rgba(148,163,184,0.35)" stroke-width="1" stroke-dasharray="2 3"/>
          <line x1="60" y1="174" x2="180" y2="174" stroke="rgba(148,163,184,0.35)" stroke-width="1" stroke-dasharray="2 3"/>

          <!-- Fracture line overlay -->
          ${fractureLines}

          <!-- Segment labels -->
          <text x="44" y="62" font-size="11" font-weight="700" fill="${segment === '1' ? '#38bdf8' : '#64748b'}" text-anchor="middle">1</text>
          <text x="44" y="134" font-size="11" font-weight="700" fill="${segment === '2' ? '#38bdf8' : '#64748b'}" text-anchor="middle">2</text>
          <text x="44" y="202" font-size="11" font-weight="700" fill="${segment === '3' || segment === '4' ? '#38bdf8' : '#64748b'}" text-anchor="middle">${segment === '4' ? '4' : '3'}</text>

          <text x="195" y="${midY + 4}" font-size="12" font-weight="800" fill="${segColor}" text-anchor="middle">${boneCode}${segment}-${type}${group}</text>
        </svg>
        <div class="mini-svg-caption">Sơ đồ vị trí đoạn xương (1: Đầu gần • 2: Thân • 3: Đầu xa • 4: Mắt cá) &amp; hình thái đường gãy ${type}${group}</div>
      </div>
    `;
  }

  function mountAoOtaTool(container, ctx) {
    const ui = global.MedUI;
    const state = {
      bone: '3',      // Femur default
      segment: '2',   // Diaphyseal default
      type: 'B',
      group: '2',
      side: 'Phải',
      qualifier: ''   // '' | 'open' | 'displaced'
    };

    function normalizeGroup() {
      const dict = getTypeDict(state.segment);
      const valid = dict[state.type].groups.map((g) => g.code);
      if (!valid.includes(state.group)) state.group = valid[0];
    }

    function render() {
      const boneObj = BONES.find((b) => b.code === state.bone) || BONES[0];
      if (state.segment === '4' && !boneObj.hasMalleolar) state.segment = '3';
      const dict = getTypeDict(state.segment);
      normalizeGroup();
      const typeObj = dict[state.type];
      const groupObj = typeObj.groups.find((g) => g.code === state.group) || typeObj.groups[0];
      const segObj = state.segment === '4' ? MALLEOLAR_SEGMENT : SEGMENTS.find((s) => s.code === state.segment);

      const fullCode = `${state.bone}${state.segment}-${state.type}${groupObj.code}`;
      const tier = state.type === 'A' ? 'good' : state.type === 'B' ? 'mod' : 'severe';
      const qualText = state.qualifier === 'open' ? ' • Gãy hở' : state.qualifier === 'displaced' ? ' • Di lệch rõ' : '';

      ctx.setLivePill(`<span style="color:${ui.tierColorVar(tier)};">AO/OTA: ${fullCode}</span><span style="color:var(--text-muted);font-weight:500;">• ${boneObj.nameVi}</span>`);

      const report = [
        `PHÂN LOẠI GÃY XƯƠNG THEO AO/OTA (CẬP NHẬT 2018)`,
        `- Mã phân loại: ${fullCode}${state.side ? ' (' + state.side + ')' : ''}`,
        `- Xương: ${boneObj.nameVi} (${boneObj.nameEn})`,
        `- Đoạn xương: ${segObj.nameVi} (${segObj.nameEn})`,
        `- Loại: ${state.type} — ${typeObj.nameVi}`,
        `- Nhóm: ${groupObj.label} (${groupObj.desc})`,
        state.qualifier ? `- Đặc điểm kèm theo: ${state.qualifier === 'open' ? 'Gãy hở (cần phân độ Gustilo–Anderson)' : 'Di lệch rõ / gập góc'}` : ''
      ].filter(Boolean).join('\n');

      const availSegs = boneObj.hasMalleolar ? [...SEGMENTS, MALLEOLAR_SEGMENT] : SEGMENTS;

      container.innerHTML = `
        <div class="tool-grid">
          <div class="tool-main-col">
            <section class="card">
              <div class="card-header">
                <h2 class="card-title">Xây dựng mã phân loại gãy xương dài AO/OTA 2018</h2>
                <div class="segmented">
                  <button type="button" data-aoside="Phải" class="${state.side === 'Phải' ? 'active' : ''}">Bên Phải</button>
                  <button type="button" data-aoside="Trái" class="${state.side === 'Trái' ? 'active' : ''}">Bên Trái</button>
                </div>
              </div>

              <div class="form-section">
                <div class="form-section-title">1. Chọn xương dài (Bản 2018 tách riêng xương đôi cẳng tay / cẳng chân)</div>
                <div class="option-grid compact">
                  ${BONES.map(
                    (b) => `
                    <button type="button" class="option-card ${state.bone === b.code ? 'is-selected' : ''}" data-bone="${b.code}">
                      <span class="option-card-head">
                        <span class="option-card-title">${ui.esc(b.nameVi)}</span>
                        <span class="pt-badge">${b.code}</span>
                      </span>
                      <span class="option-card-sub">${ui.esc(b.nameEn)}</span>
                    </button>`
                  ).join('')}
                </div>
              </div>

              <div class="form-section">
                <div class="form-section-title">2. Chọn đoạn xương giải phẫu</div>
                <div class="option-grid compact">
                  ${availSegs.map(
                    (s) => `
                    <button type="button" class="option-card ${state.segment === s.code ? 'is-selected' : ''}" data-seg="${s.code}">
                      <span class="option-card-head">
                        <span class="option-card-title">${ui.esc(s.nameVi)}</span>
                        <span class="pt-badge">${s.code}</span>
                      </span>
                      <span class="option-card-sub">${ui.esc(s.nameEn)}</span>
                    </button>`
                  ).join('')}
                </div>
              </div>

              <div class="form-section">
                <div class="form-section-title">3. Chọn loại hình thái đường gãy (A / B / C)</div>
                <div class="option-grid">
                  ${['A', 'B', 'C'].map(
                    (t) => `
                    <button type="button" class="option-card ${state.type === t ? 'is-selected' : ''}" data-type="${t}">
                      <span class="option-card-head">
                        <span class="option-card-title">Loại ${t} — ${ui.esc(dict[t].nameVi)}</span>
                        <span class="pt-badge">${t}</span>
                      </span>
                      <span class="option-card-sub">${ui.esc(dict[t].desc)}</span>
                    </button>`
                  ).join('')}
                </div>
              </div>

              <div class="form-section">
                <div class="form-section-title">4. Chọn nhóm chi tiết (Group .1 / .2 / .3)</div>
                <div class="check-list">
                  ${typeObj.groups.map(
                    (g) => `
                    <button type="button" class="option-card ${groupObj.code === g.code ? 'is-selected' : ''}" data-grp="${g.code}">
                      <span class="option-card-head">
                        <span class="option-card-title">${ui.esc(g.label)}</span>
                        <span class="pt-badge">${fullCode.slice(0, -1)}${g.code}</span>
                      </span>
                      <span class="option-card-sub">${ui.esc(g.desc)}</span>
                    </button>`
                  ).join('')}
                </div>
              </div>

              <div class="form-section">
                <div class="form-section-title">Đặc điểm bổ sung (tùy chọn)</div>
                <div class="segmented">
                  <button type="button" data-qual="" class="${state.qualifier === '' ? 'active' : ''}">Không ghi thêm</button>
                  <button type="button" data-qual="displaced" class="${state.qualifier === 'displaced' ? 'active' : ''}">Di lệch rõ</button>
                  <button type="button" data-qual="open" class="${state.qualifier === 'open' ? 'active' : ''}">Gãy hở</button>
                </div>
              </div>
            </section>
          </div>

          <aside class="summary-column">
            ${ui.renderResultHero({
              title: 'Mã AO/OTA 2018',
              bigText: fullCode,
              subText: `${boneObj.nameVi} (${state.side}) • ${segObj.nameVi} • ${typeObj.nameVi}${qualText}`,
              tier,
              pillText: state.type === 'A' ? 'Mức độ nhẹ' : state.type === 'B' ? 'Trung bình' : 'Phức tạp',
              metrics: [
                { label: 'Nhóm chi tiết', value: groupObj.label.split('—')[0].trim() },
                { label: 'Độ phức tạp', value: state.type === 'A' ? 'Đơn giản / ngoài khớp' : state.type === 'B' ? 'Chêm / bán phần khớp' : 'Đa mảnh / toàn phần khớp' }
              ]
            })}

            ${renderBoneSVG(state.bone, state.segment, state.type, groupObj.code)}

            ${ui.renderReportCard({ idPrefix: 'ao', text: report })}
          </aside>
        </div>

        <section class="card reference-section">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-tab="refs" role="tab">Ghi chú cập nhật AO/OTA 2018 &amp; Tài liệu</button>
          </div>
          <div class="tab-panel active" data-panel="refs">
            <ol class="ref-list">
              <li>Meinberg EG, Agel J, Roberts CS, Karam MD, Kellam JF. Fracture and Dislocation Classification Compendium—2018. <em>J Orthop Trauma</em>. 2018;32(Suppl 1):S1–S170.</li>
              <li><strong>Cập nhật 2018:</strong> Xương quay (<code>2R</code>) và xương trụ (<code>2U</code>) được mã hóa riêng; xương mác dùng mã <code>4F</code> (thay cho ghép chung <code>4</code> như bản 2007). Nhóm B1/C1 thân xương đã được tinh giản thành B2/B3 và C2/C3.</li>
            </ol>
          </div>
        </section>
      `;

      container.querySelectorAll('[data-bone]').forEach((b) => b.addEventListener('click', () => { state.bone = b.getAttribute('data-bone'); render(); }));
      container.querySelectorAll('[data-seg]').forEach((b) => b.addEventListener('click', () => { state.segment = b.getAttribute('data-seg'); render(); }));
      container.querySelectorAll('[data-type]').forEach((b) => b.addEventListener('click', () => { state.type = b.getAttribute('data-type'); render(); }));
      container.querySelectorAll('[data-grp]').forEach((b) => b.addEventListener('click', () => { state.group = b.getAttribute('data-grp'); render(); }));
      container.querySelectorAll('[data-aoside]').forEach((b) => b.addEventListener('click', () => { state.side = b.getAttribute('data-aoside'); render(); }));
      container.querySelectorAll('[data-qual]').forEach((b) => b.addEventListener('click', () => { state.qualifier = b.getAttribute('data-qual'); render(); }));

      ui.bindReportCard(container, 'ao', ctx, 'Đã sao chép mã phân loại AO/OTA');
      ui.bindTabs(container);
    }

    render();
  }

  global.MedTools.register({
    id: 'ao-ota',
    name: 'Phân loại gãy xương theo AO/OTA 2018',
    shortName: 'AO/OTA 2018 (Gãy xương)',
    category: 'Cơ xương khớp (MSK)',
    description: 'Mã hóa xương dài 1–4, đoạn, loại A/B/C & nhóm .1–.3',
    keywords: ['ao', 'ota', 'gay xuong', 'fracture', 'co xuong khop', 'weber', '44'],
    status: 'ready',
    mount: mountAoOtaTool
  });
})(window);
