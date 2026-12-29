/**
 * Phân độ hoại tử vô khuẩn chỏm xương đùi theo Ficat & Arlet (Giai đoạn 0, I, IIA, IIB, III, IV)
 * Lưu ý: Người dùng thường gọi "A-F" do viết tắt Arlet–Ficat (Ficat & Arlet).
 */
(function (global) {
  'use strict';

  const STAGES = [
    {
      key: '0',
      label: 'Giai đoạn 0',
      title: 'Tiền lâm sàng / Tiền X-quang',
      tier: 'good',
      collapse: 'Không',
      clinical: 'Không triệu chứng (thường phát hiện tình cờ khi khảo sát khớp háng đối bên).',
      xray: 'Bình thường.',
      mri: 'Bình thường (hoặc bất thường vi thể hồi cứu).',
      mgmt: 'Theo dõi định kỳ và kiểm soát yếu tố nguy cơ (rượu, corticoid).'
    },
    {
      key: 'I',
      label: 'Giai đoạn I',
      title: 'Tiền X-quang (có triệu chứng)',
      tier: 'good',
      collapse: 'Không',
      clinical: 'Đau khớp háng / vùng bẹn, tăng khi chịu lực.',
      xray: 'Bình thường (hoặc loãng xương kín đáo không đặc hiệu).',
      mri: 'Bất thường đặc hiệu: phù tủy xương, dải tín hiệu thấp hình ngoằn ngoèo trên T1W & dấu hiệu đường đôi (double-line sign) trên T2W.',
      mgmt: 'Bảo tồn chỏm: giảm tải chịu lực, thuốc, cân nhắc khoan giải áp chỏm (Core decompression).'
    },
    {
      key: 'IIA',
      label: 'Giai đoạn IIA',
      title: 'Chuyển tiếp sớm (chưa xẹp chỏm)',
      tier: 'mod',
      collapse: 'Không (chỏm còn tròn)',
      clinical: 'Đau khớp háng tăng dần, hạn chế vận động nhẹ.',
      xray: 'Vùng xơ xương khu trú (sclerosis) và/hoặc ổ nang dưới sụn (cysts) dạng lốm đốm; mặt chỏm còn tròn đều.',
      mri: 'Khoanh vùng rõ ổ hoại tử dưới sụn, bờ sụn khớp còn nguyên vẹn.',
      mgmt: 'Phẫu thuật bảo tồn chỏm: khoan giải áp ± ghép xương / tế bào gốc.'
    },
    {
      key: 'IIB',
      label: 'Giai đoạn IIB',
      title: 'Chuyển tiếp muộn (nguy cơ xẹp cao)',
      tier: 'mod',
      collapse: 'Sớm / cận xẹp (vẫn giữ khe khớp)',
      clinical: 'Đau rõ hơn, cứng khớp, khập khiễng nhẹ.',
      xray: 'Vùng xơ xương – nang dưới sụn rõ rệt hơn, có thể thấy đường nứt dưới sụn rất sớm (ranh giới chuyển tiếp sang giai đoạn III).',
      mri: 'Ổ hoại tử lớn rõ ranh giới, phù tủy quanh tổn thương.',
      mgmt: 'Cân nhắc khoan giải áp ghép xương có cuống mạch hoặc đục xương chỉnh trục (osteotomy).'
    },
    {
      key: 'III',
      label: 'Giai đoạn III',
      title: 'Xẹp chỏm / Dấu hiệu liềm sáng',
      tier: 'large',
      collapse: 'Có (Crescent sign / xẹp mặt chỏm)',
      clinical: 'Đau nhiều, đi khập khiễng rõ, hạn chế xoay trong và dạng háng.',
      xray: 'Mất hình cầu / xẹp lún chỏm xương đùi và DẤU HIỆU LIỀM SÁNG (Crescent sign — đường gãy dưới sụn). Khe khớp còn bảo tồn.',
      mri: 'Đường gãy dưới sụn rõ, biến dạng mặt khớp chỏm, khe khớp chưa hẹp nhiều.',
      mgmt: 'Tùy tuổi & mức xẹp: đục xương chỉnh trục / ghép xương chọn lọc hoặc thay khớp háng (THA).'
    },
    {
      key: 'IV',
      label: 'Giai đoạn IV',
      title: 'Thoái hóa khớp háng thứ phát',
      tier: 'severe',
      collapse: 'Xẹp nặng + Hẹp khe khớp',
      clinical: 'Đau nặng kéo dài cả khi nghỉ, mất chức năng vận động đáng kể.',
      xray: 'Xẹp biến dạng nặng chỏm xương đùi, HẸP KHE KHỚP rõ, đặc xương dưới sụn, nang và gai xương cả phía ổ cối (thoái hóa thứ phát).',
      mri: 'Hủy hoại sụn khớp lan rộng, tràn dịch khớp, thoái hóa xương dưới sụn hai phía.',
      mgmt: 'Thay khớp háng toàn phần (Total Hip Arthroplasty — THA).'
    }
  ];

  function renderHipSVG(stageKey) {
    const isI = stageKey === 'I';
    const isII = stageKey === 'IIA' || stageKey === 'IIB';
    const isIII = stageKey === 'III';
    const isIV = stageKey === 'IV';

    const headY = isIII ? 80 : isIV ? 86 : 74;
    const headRy = isIII ? 30 : isIV ? 26 : 36;
    const jointGap = isIV ? 3 : 10;
    const cupStroke = isIV ? '#ef4444' : '#94a3b8';

    return `
      <div class="mini-svg-card">
        <svg viewBox="0 0 240 200" xmlns="http://www.w3.org/2000/svg" aria-label="Sơ đồ minh họa hoại tử chỏm xương đùi Ficat-Arlet ${stageKey}">
          <!-- Ổ cối (Acetabulum) -->
          <path d="M 62,88 A 56,56 0 0,1 178,88" fill="none" stroke="${cupStroke}" stroke-width="${isIV ? '10' : '7'}" stroke-linecap="round"/>
          ${isIV ? `<path d="M 60,92 L 48,104 M 180,92 L 194,104" stroke="#ef4444" stroke-width="4" stroke-linecap="round"/>` : ''}

          <!-- Khe khớp -->
          <path d="M 76,${90 - jointGap * 0.2} A 44,44 0 0,1 164,${90 - jointGap * 0.2}" fill="none" stroke="rgba(56,189,248,0.22)" stroke-width="${jointGap}"/>

          <!-- Cổ & thân trên xương đùi -->
          <path d="M 96,102 L 82,168 L 136,168 L 138,106 Z" fill="rgba(226,232,240,0.14)" stroke="#cbd5e1" stroke-width="2"/>

          <!-- Chỏm xương đùi -->
          <ellipse cx="120" cy="${headY}" rx="38" ry="${headRy}" fill="rgba(226,232,240,0.18)" stroke="${isIV ? '#ef4444' : isIII ? '#f97316' : '#cbd5e1'}" stroke-width="2.4"/>

          <!-- Stage-specific pathology -->
          ${isI ? `<path d="M 96,64 Q 120,44 146,64" fill="none" stroke="#38bdf8" stroke-width="2.4" stroke-dasharray="4 2"/><path d="M 99,68 Q 120,50 143,68" fill="none" stroke="#22c55e" stroke-width="1.8"/><text x="120" y="79" font-size="8.5" font-weight="700" fill="#38bdf8" text-anchor="middle">Double-line MRI</text>` : ''}

          ${isII ? `<ellipse cx="120" cy="60" rx="${stageKey === 'IIB' ? 24 : 18}" ry="13" fill="rgba(245,158,11,0.35)" stroke="#facc15" stroke-width="2"/><circle cx="112" cy="59" r="3.5" fill="#0f172a" stroke="#facc15" stroke-width="1.2"/><circle cx="127" cy="62" r="3" fill="#0f172a" stroke="#facc15" stroke-width="1.2"/><text x="120" y="88" font-size="8.5" font-weight="700" fill="#fde047" text-anchor="middle">Xơ xương / nang</text>` : ''}

          ${isIII ? `<path d="M 92,62 Q 120,48 148,62" fill="none" stroke="#0f172a" stroke-width="6" stroke-linecap="round"/><path d="M 92,62 Q 120,48 148,62" fill="none" stroke="#fb923c" stroke-width="2.4" stroke-linecap="round"/><text x="120" y="92" font-size="8.5" font-weight="700" fill="#fdba74" text-anchor="middle">Crescent sign</text>` : ''}

          ${isIV ? `<ellipse cx="120" cy="70" rx="28" ry="12" fill="rgba(239,68,68,0.38)" stroke="#ef4444" stroke-width="2"/><text x="120" y="96" font-size="8.5" font-weight="700" fill="#fca5a5" text-anchor="middle">Hẹp khe + thoái hóa</text>` : ''}

          <text x="120" y="190" font-size="11" font-weight="800" fill="#e2e8f0" text-anchor="middle">Ficat &amp; Arlet — Giai đoạn ${stageKey}</text>
        </svg>
        <div class="mini-svg-caption">
          ${stageKey === '0' ? 'Chỏm xương đùi tròn đều, khe khớp bình thường.'
            : isI ? 'MRI thấy dấu hiệu đường đôi (double-line sign); X-quang bình thường.'
            : isII ? 'Xơ xương &amp; nang dưới sụn; chỏm còn giữ hình cầu.'
            : isIII ? 'Dấu hiệu liềm sáng (đường gãy dưới sụn) &amp; xẹp lún chỏm; khe khớp còn.'
            : 'Xẹp nặng chỏm, hẹp khe khớp &amp; gai xương ổ cối.'}
        </div>
      </div>
    `;
  }

  function mountFicatTool(container, ctx) {
    const ui = global.MedUI;
    const state = {
      side: 'Phải', // 'Phải' | 'Trái'
      rightStage: 'IIA',
      leftStage: '0'
    };

    function getCurrentStageObj() {
      const k = state.side === 'Phải' ? state.rightStage : state.leftStage;
      return STAGES.find((s) => s.key === k) || STAGES[0];
    }

    function render() {
      const rObj = STAGES.find((s) => s.key === state.rightStage);
      const lObj = STAGES.find((s) => s.key === state.leftStage);
      const cur = getCurrentStageObj();

      ctx.setLivePill(
        `<span style="color:${ui.tierColorVar(rObj.tier)};">P: GĐ ${rObj.key}</span>` +
        `<span style="color:var(--text-muted);font-weight:500;">•</span>` +
        `<span style="color:${ui.tierColorVar(lObj.tier)};">T: GĐ ${lObj.key}</span>`
      );

      const report = [
        `PHÂN ĐỘ HOẠI TỬ VÔ KHUẨN CHỎM XƯƠNG ĐÙI (FICAT & ARLET)`,
        `- Khớp háng Phải: ${rObj.label} (${rObj.title}) — X-quang: ${rObj.xray}`,
        `- Khớp háng Trái: ${lObj.label} (${lObj.title}) — X-quang: ${lObj.xray}`,
        `- Hướng xử trí tham khảo (bên ${state.side}): ${cur.mgmt}`
      ].join('\n');

      container.innerHTML = `
        <div class="tool-subtabs" role="tablist">
          <button type="button" class="subtab-btn ${state.side === 'Phải' ? 'active' : ''}" data-hside="Phải">Khớp háng Phải (GĐ ${rObj.key})</button>
          <button type="button" class="subtab-btn ${state.side === 'Trái' ? 'active' : ''}" data-hside="Trái">Khớp háng Trái (GĐ ${lObj.key})</button>
        </div>

        <div class="tool-grid">
          <div class="tool-main-col">
            <section class="card">
              <div class="card-header">
                <h2 class="card-title">Chọn giai đoạn Ficat &amp; Arlet (Khớp háng ${state.side})</h2>
              </div>
              <div class="form-section">
                <p class="form-hint">Lưu ý: Hoại tử chỏm xương đùi thường gặp hai bên — nên đối chiếu và phân độ riêng cả khớp háng Phải và Trái.</p>
                <div class="check-list">
                  ${STAGES.map(
                    (s) => `
                    <button type="button" class="option-card ${cur.key === s.key ? 'is-selected' : ''}" data-fstage="${s.key}">
                      <span class="option-card-head">
                        <span class="option-card-title">${s.label} — ${ui.esc(s.title)}</span>
                        <span class="pt-badge" style="color:${ui.tierColorVar(s.tier)};">${s.collapse}</span>
                      </span>
                      <span class="option-card-sub"><strong>X-quang:</strong> ${ui.esc(s.xray)}<br/><strong>MRI:</strong> ${ui.esc(s.mri)}</span>
                    </button>`
                  ).join('')}
                </div>
              </div>
            </section>
          </div>

          <aside class="summary-column">
            ${ui.renderResultHero({
              title: `Khớp háng ${state.side} (Ficat & Arlet)`,
              bigText: `GĐ ${cur.key}`,
              subText: `${cur.title} — ${cur.mgmt}`,
              tier: cur.tier,
              pillText: `Xẹp chỏm: ${cur.collapse}`,
              metrics: [
                { label: 'Háng Phải', value: `GĐ ${rObj.key}`, color: ui.tierColorVar(rObj.tier) },
                { label: 'Háng Trái', value: `GĐ ${lObj.key}`, color: ui.tierColorVar(lObj.tier) }
              ]
            })}

            ${renderHipSVG(cur.key)}

            ${ui.renderReportCard({ idPrefix: 'ficat', text: report })}
          </aside>
        </div>

        <section class="card reference-section">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-tab="tbl" role="tab">Bảng so sánh Ficat &amp; Arlet</button>
            <button type="button" class="tab-btn" data-tab="refs" role="tab">Tài liệu tham khảo</button>
          </div>
          <div class="tab-panel active" data-panel="tbl">
            <div style="overflow-x:auto;">
              <table class="data-table">
                <thead><tr><th>Giai đoạn</th><th>Lâm sàng</th><th>X-quang</th><th>MRI</th><th>Điều trị chính</th></tr></thead>
                <tbody>
                  ${STAGES.map(
                    (s) => `
                    <tr class="${cur.key === s.key ? 'row-active' : ''}">
                      <td><strong style="color:${ui.tierColorVar(s.tier)};">${s.key}</strong></td>
                      <td>${ui.esc(s.clinical)}</td>
                      <td>${ui.esc(s.xray)}</td>
                      <td>${ui.esc(s.mri)}</td>
                      <td>${ui.esc(s.mgmt)}</td>
                    </tr>`
                  ).join('')}
                </tbody>
              </table>
            </div>
          </div>
          <div class="tab-panel" data-panel="refs">
            <ol class="ref-list">
              <li>Ficat RP. Idiopathic bone necrosis of the femoral head. Early diagnosis and treatment. <em>J Bone Joint Surg Br</em>. 1985;67(1):3–9.</li>
              <li>Radiopaedia.org — Ficat and Arlet classification of avascular necrosis of the femoral head.</li>
            </ol>
          </div>
        </section>
      `;

      container.querySelectorAll('[data-hside]').forEach((b) => b.addEventListener('click', () => { state.side = b.getAttribute('data-hside'); render(); }));
      container.querySelectorAll('[data-fstage]').forEach((b) => {
        b.addEventListener('click', () => {
          const k = b.getAttribute('data-fstage');
          if (state.side === 'Phải') state.rightStage = k;
          else state.leftStage = k;
          render();
        });
      });

      ui.bindReportCard(container, 'ficat', ctx, 'Đã sao chép kết quả Ficat & Arlet');
      ui.bindTabs(container);
    }

    render();
  }

  global.MedTools.register({
    id: 'ficat-arlet',
    name: 'Phân độ hoại tử chỏm xương đùi (Ficat–Arlet)',
    shortName: 'Ficat–Arlet (AVN háng)',
    category: 'Cơ xương khớp (MSK)',
    description: 'Giai đoạn 0, I, IIA, IIB, III (Crescent), IV hai bên',
    keywords: ['ficat', 'arlet', 'a-f', 'avn', 'hoai tu chom xuong dui', 'crescent sign', 'khop hang'],
    status: 'ready',
    mount: mountFicatTool
  });
})(window);
