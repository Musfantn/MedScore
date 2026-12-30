/**
 * Thang điểm NIHSS (National Institutes of Health Stroke Scale — 0 đến 42 điểm)
 * Đầy đủ 11 mục (15 tiểu mục chuẩn), hỗ trợ đánh dấu UN (Untestable = 0 điểm),
 * quy tắc hôn mê (1a = 3), gợi ý tắc mạch lớn (LVO) và ngưỡng lấy huyết khối cơ học (EVT).
 */
(function (global) {
  'use strict';

  const NIHSS_ITEMS = [
    {
      id: '1a', domain: 'consciousness', title: '1a. Mức độ ý thức',
      desc: 'Đánh giá mức tỉnh táo ngay khi tiếp xúc (kể cả bệnh nhân đặt nội khí quản vẫn cho điểm 0–3).',
      options: [
        { v: 0, label: '0 — Tỉnh táo, đáp ứng nhanh nhạy' },
        { v: 1, label: '1 — Lơ mơ, thức tỉnh khi kích thích nhẹ' },
        { v: 2, label: '2 — Ngủ gà / hôn mê nông, cần kích thích lặp lại hoặc kích thích đau' },
        { v: 3, label: '3 — Hôn mê sâu, chỉ còn phản xạ vận động/tự động hoặc mềm nhũn' }
      ]
    },
    {
      id: '1b', domain: 'consciousness', title: '1b. Câu hỏi định hướng (Tháng & Tuổi)',
      desc: 'Hỏi tháng hiện tại và tuổi bệnh nhân (chỉ chấm câu trả lời đầu tiên, không gợi ý).',
      options: [
        { v: 0, label: '0 — Trả lời đúng cả hai câu' },
        { v: 1, label: '1 — Trả lời đúng 1 câu (hoặc không nói được do NKQ/nói khó nặng)' },
        { v: 2, label: '2 — Sai cả hai câu (hoặc thất ngôn nặng/hôn mê)' }
      ]
    },
    {
      id: '1c', domain: 'consciousness', title: '1c. Làm theo mệnh lệnh (Mắt & Tay)',
      desc: 'Yêu cầu nhắm/mở mắt và nắm/mở bàn tay bên lành (được làm mẫu 1 lần nếu không hiểu).',
      options: [
        { v: 0, label: '0 — Thực hiện đúng cả 2 mệnh lệnh' },
        { v: 1, label: '1 — Thực hiện đúng 1 mệnh lệnh' },
        { v: 2, label: '2 — Không thực hiện được mệnh lệnh nào' }
      ]
    },
    {
      id: '2', domain: 'cranial', title: '2. Vận nhãn ngang (Best Gaze)',
      desc: 'Chỉ đánh giá chuyển động mắt theo chiều ngang (tự ý hoặc phản xạ mắt búp bê).',
      options: [
        { v: 0, label: '0 — Bình thường' },
        { v: 1, label: '1 — Liệt nhìn một phần (bất thường 1 hoặc 2 mắt, không cố định)' },
        { v: 2, label: '2 — Nhìn lệch bắt buộc hoặc liệt nhìn hoàn toàn (không khắc phục bằng mắt búp bê)' }
      ]
    },
    {
      id: '3', domain: 'cranial', title: '3. Thị trường (Visual Fields)',
      desc: 'Kiểm tra cả 4 góc phần tư bằng đối chiếu đếm ngón tay hoặc phản xạ chớp mắt đe dọa.',
      options: [
        { v: 0, label: '0 — Không khiếm khuyết thị trường' },
        { v: 1, label: '1 — Bán manh một phần (góc phần tư)' },
        { v: 2, label: '2 — Bán manh hoàn toàn' },
        { v: 3, label: '3 — Bán manh hai bên / mù vỏ não' }
      ]
    },
    {
      id: '4', domain: 'cranial', title: '4. Liệt mặt (Facial Palsy)',
      desc: 'Yêu cầu nhe răng, nhướng mày, nhắm chặt mắt (kích thích đau xem nhăn mặt nếu không hợp tác).',
      options: [
        { v: 0, label: '0 — Bình thường, cân đối' },
        { v: 1, label: '1 — Liệt nhẹ (mờ rãnh mũi–má, lệch nhẹ khi cười)' },
        { v: 2, label: '2 — Liệt một phần (liệt hoàn toàn hoặc gần hoàn toàn nửa dưới mặt)' },
        { v: 3, label: '3 — Liệt hoàn toàn (mất cử động cả nửa trên và dưới mặt, 1 hoặc 2 bên)' }
      ]
    },
    {
      id: '5a', domain: 'motor', title: '5a. Vận động TAY TRÁI',
      desc: 'Nâng tay 90° (ngồi) hoặc 45° (nằm) và giữ trong 10 giây.',
      options: [
        { v: 0, label: '0 — Không rơi trong 10 giây' },
        { v: 1, label: '1 — Rơi dần nhưng chưa chạm giường trong 10 giây' },
        { v: 2, label: '2 — Chống được trọng lực một phần nhưng rơi chạm giường trước 10 giây' },
        { v: 3, label: '3 — Không chống được trọng lực, rơi ngay (vẫn có cử động nhẹ)' },
        { v: 4, label: '4 — Liệt hoàn toàn, không cử động' },
        { v: 'UN', label: 'UN — Không đánh giá được (cụt chi / cứng khớp — 0đ)' }
      ]
    },
    {
      id: '5b', domain: 'motor', title: '5b. Vận động TAY PHẢI',
      desc: 'Nâng tay 90° (ngồi) hoặc 45° (nằm) và giữ trong 10 giây.',
      options: [
        { v: 0, label: '0 — Không rơi trong 10 giây' },
        { v: 1, label: '1 — Rơi dần nhưng chưa chạm giường trong 10 giây' },
        { v: 2, label: '2 — Chống được trọng lực một phần nhưng rơi chạm giường trước 10 giây' },
        { v: 3, label: '3 — Không chống được trọng lực, rơi ngay (vẫn có cử động nhẹ)' },
        { v: 4, label: '4 — Liệt hoàn toàn, không cử động' },
        { v: 'UN', label: 'UN — Không đánh giá được (cụt chi / cứng khớp — 0đ)' }
      ]
    },
    {
      id: '6a', domain: 'motor', title: '6a. Vận động CHÂN TRÁI',
      desc: 'Nâng chân 30° khi nằm ngửa và giữ trong 5 giây.',
      options: [
        { v: 0, label: '0 — Không rơi trong 5 giây' },
        { v: 1, label: '1 — Rơi dần nhưng chưa chạm giường trong 5 giây' },
        { v: 2, label: '2 — Chống được trọng lực một phần nhưng rơi chạm giường trước 5 giây' },
        { v: 3, label: '3 — Không chống được trọng lực, rơi ngay (vẫn có cử động nhẹ)' },
        { v: 4, label: '4 — Liệt hoàn toàn, không cử động' },
        { v: 'UN', label: 'UN — Không đánh giá được (cụt chi / cứng khớp — 0đ)' }
      ]
    },
    {
      id: '6b', domain: 'motor', title: '6b. Vận động CHÂN PHẢI',
      desc: 'Nâng chân 30° khi nằm ngửa và giữ trong 5 giây.',
      options: [
        { v: 0, label: '0 — Không rơi trong 5 giây' },
        { v: 1, label: '1 — Rơi dần nhưng chưa chạm giường trong 5 giây' },
        { v: 2, label: '2 — Chống được trọng lực một phần nhưng rơi chạm giường trước 5 giây' },
        { v: 3, label: '3 — Không chống được trọng lực, rơi ngay (vẫn có cử động nhẹ)' },
        { v: 4, label: '4 — Liệt hoàn toàn, không cử động' },
        { v: 'UN', label: 'UN — Không đánh giá được (cụt chi / cứng khớp — 0đ)' }
      ]
    },
    {
      id: '7', domain: 'motor', title: '7. Thất điều chi (Limb Ataxia)',
      desc: 'Nghiệm pháp ngón tay–chỉ mũi và gót chân–đầu gối hai bên (không tính yếu cơ).',
      options: [
        { v: 0, label: '0 — Không có thất điều' },
        { v: 1, label: '1 — Thất điều ở 1 chi' },
        { v: 2, label: '2 — Thất điều ở 2 chi trở lên' },
        { v: 'UN', label: 'UN — Không đánh giá được (cụt chi / cứng khớp — 0đ)' }
      ]
    },
    {
      id: '8', domain: 'language', title: '8. Cảm giác (Sensory)',
      desc: 'Khám cảm giác châm kim (pinprick) hoặc phản ứng nhăn mặt/rút tay khi hôn mê.',
      options: [
        { v: 0, label: '0 — Bình thường, không mất cảm giác' },
        { v: 1, label: '1 — Giảm cảm giác nhẹ – vừa (cảm thấy tù hơn nhưng vẫn nhận biết)' },
        { v: 2, label: '2 — Mất cảm giác nặng hoặc hoàn toàn (hoặc hôn mê 1a=3)' }
      ]
    },
    {
      id: '9', domain: 'language', title: '9. Ngôn ngữ tốt nhất / Thất ngôn (Best Language)',
      desc: 'Gọi tên đồ vật, mô tả tranh, đọc câu ngắn.',
      options: [
        { v: 0, label: '0 — Không thất ngôn, bình thường' },
        { v: 1, label: '1 — Thất ngôn nhẹ – vừa (giảm lưu loát/hiểu nhưng vẫn giao tiếp được)' },
        { v: 2, label: '2 — Thất ngôn nặng (giao tiếp rất rời rạc, khó hiểu)' },
        { v: 3, label: '3 — Câm điếc / thất ngôn toàn bộ (hoặc hôn mê 1a=3)' }
      ]
    },
    {
      id: '10', domain: 'language', title: '10. Nói khó / Loạn vận ngôn (Dysarthria)',
      desc: 'Đọc hoặc lặp lại các từ chuẩn; chỉ đánh dấu UN nếu đặt nội khí quản / rào cản cơ học.',
      options: [
        { v: 0, label: '0 — Phát âm bình thường' },
        { v: 1, label: '1 — Nói khó nhẹ – vừa (nói ngọng vài từ nhưng còn hiểu được)' },
        { v: 2, label: '2 — Nói khó nặng (nói không rõ gần như không hiểu, hoặc câm)' },
        { v: 'UN', label: 'UN — Không đánh giá được (NKQ / rào cản cơ học — 0đ)' }
      ]
    },
    {
      id: '11', domain: 'language', title: '11. Bỏ quên / Triệt tiêu (Extinction & Inattention)',
      desc: 'Đánh giá bỏ quên thị giác và/hoặc cảm giác khi kích thích đồng thời hai bên.',
      options: [
        { v: 0, label: '0 — Không bất thường' },
        { v: 1, label: '1 — Bỏ quên / triệt tiêu ở 1 phương thức (thị giác, xúc giác, thính giác...)' },
        { v: 2, label: '2 — Bỏ quên nặng nửa người hoặc > 1 phương thức (không nhận ra tay mình)' }
      ]
    }
  ];

  const DOMAIN_LABELS = {
    consciousness: 'Ý thức (1a–1c)',
    cranial: 'Thần kinh sọ (2–4)',
    motor: 'Vận động & Thất điều (5–7)',
    language: 'Cảm giác / Ngôn ngữ / Bỏ quên (8–11)'
  };

  function numVal(v) {
    return typeof v === 'number' ? v : 0;
  }

  function getSeverity(score) {
    if (score === 0) return { label: 'Không có triệu chứng đột quỵ', tier: 'good', range: '0 điểm' };
    if (score <= 4) return { label: 'Đột quỵ nhẹ', tier: 'good', range: '1 – 4 điểm' };
    if (score <= 15) return { label: 'Đột quỵ trung bình', tier: 'mod', range: '5 – 15 điểm' };
    if (score <= 20) return { label: 'Đột quỵ trung bình – nặng', tier: 'large', range: '16 – 20 điểm' };
    return { label: 'Đột quỵ nặng', tier: 'severe', range: '21 – 42 điểm' };
  }

  function mountNihssTool(container, ctx) {
    const ui = global.MedUI;
    const state = {};
    NIHSS_ITEMS.forEach((it) => { state[it.id] = 0; });

    function getTotals() {
      const domains = { consciousness: 0, cranial: 0, motor: 0, language: 0 };
      let total = 0;
      const unItems = [];
      NIHSS_ITEMS.forEach((it) => {
        const raw = state[it.id];
        if (raw === 'UN') unItems.push(it.id);
        const nv = numVal(raw);
        domains[it.domain] += nv;
        total += nv;
      });
      return { total, domains, unItems };
    }

    function applyComaRule() {
      state['1a'] = 3;
      state['1b'] = 2;
      state['1c'] = 2;
      state['4'] = 3;
      state['5a'] = 4;
      state['5b'] = 4;
      state['6a'] = 4;
      state['6b'] = 4;
      state['7'] = 0;
      state['8'] = 2;
      state['9'] = 3;
      state['10'] = 2;
      state['11'] = 2;
      render();
      ctx.showToast('Đã áp dụng quy tắc chấm điểm hôn mê (1a = 3)');
    }

    function hasCorticalSign() {
      return numVal(state['2']) >= 1 || numVal(state['9']) >= 1 || numVal(state['11']) >= 1;
    }

    function buildReport(total, sev, domains, unItems) {
      const lines = [
        `ĐÁNH GIÁ THANG ĐIỂM NIHSS — ĐỘT QUỴ NÃO CẤP`,
        `- Tổng điểm NIHSS: ${total}/42 điểm — ${sev.label} (${sev.range})`,
        `- Phân bổ nhóm: Ý thức ${domains.consciousness} • Thần kinh sọ ${domains.cranial} • Vận động/thất điều ${domains.motor} • Cảm giác/ngôn ngữ/bỏ quên ${domains.language}`,
        '- Chi tiết từng mục:'
      ];
      NIHSS_ITEMS.forEach((it) => {
        const raw = state[it.id];
        const valText = raw === 'UN' ? 'UN (0đ)' : `${raw}đ`;
        lines.push(`  + ${it.id}: ${valText}`);
      });
      if (unItems.length) {
        lines.push(`- Mục không đánh giá được (UN): ${unItems.join(', ')}`);
      }
      if (total >= 6) {
        lines.push('- Lưu ý lâm sàng: NIHSS ≥ 6 — đạt ngưỡng lâm sàng cân nhắc lấy huyết khối cơ học (EVT) nếu tắc mạch lớn tuần hoàn trước và ASPECTS ≥ 6.');
      }
      return lines.join('\n');
    }

    function render() {
      const { total, domains, unItems } = getTotals();
      const sev = getSeverity(total);
      const report = buildReport(total, sev, domains, unItems);
      const cortical = hasCorticalSign();

      ctx.setLivePill(
        `<span style="color:${ui.tierColorVar(sev.tier)};">NIHSS: ${total}/42</span>` +
        `<span style="color:var(--text-muted);font-weight:500;">• ${sev.label}</span>`
      );

      const alerts = [];
      if (total >= 6) {
        alerts.push('<strong>Ngưỡng lấy huyết khối cơ học (EVT):</strong> <strong>NIHSS ≥ 6</strong> đạt tiêu chuẩn lâm sàng kinh điển cân nhắc EVT nếu có tắc mạch lớn tuần hoàn trước (ICA / M1 / M2 gần) và <code>ASPECTS ≥ 6</code> (AHA/ASA &amp; Bộ Y tế QĐ 5331/QĐ-BYT).');
      }
      if (total >= 10 || (total >= 6 && cortical)) {
        alerts.push('<strong>Nghi ngờ tắc mạch lớn (LVO):</strong> Điểm NIHSS cao hoặc có dấu hiệu vỏ não (nhìn lệch / thất ngôn / bỏ quên) → ưu tiên chụp <strong>CTA / MRA</strong> mạch não khẩn để không bỏ sót LVO.');
      }
      if (total >= 1 && total <= 4) {
        alerts.push('<strong>Lưu ý đột quỵ nhẹ (NIHSS 1–4):</strong> Vẫn cần cân nhắc tiêu sợi huyết tĩnh mạch (IVT) nếu khiếm khuyết gây tàn phế chức năng (vd: thất ngôn, bán manh, yếu tay ưu thế...).');
      }

      const groupsHtml = Object.keys(DOMAIN_LABELS).map((dk) => {
        const items = NIHSS_ITEMS.filter((it) => it.domain === dk);
        return `
          <section class="card">
            <div class="card-header">
              <h2 class="card-title">${ui.esc(DOMAIN_LABELS[dk])}</h2>
              <span class="pt-badge" style="color:var(--accent);">${domains[dk]} điểm</span>
            </div>
            ${items.map((it) => {
              const cur = state[it.id];
              return `
                <div class="form-section">
                  <div class="form-section-title">
                    <span>${ui.esc(it.title)}</span>
                    <span class="pt-badge">${cur === 'UN' ? 'UN (0đ)' : `${cur}đ`}</span>
                  </div>
                  <p class="form-hint">${ui.esc(it.desc)}</p>
                  <div class="option-grid">
                    ${it.options.map((opt) => {
                      const active = cur === opt.v;
                      return `
                        <button type="button" class="option-card ${active ? 'is-selected' : ''}" data-nihss-id="${it.id}" data-nihss-val="${opt.v}">
                          <span class="option-card-title" style="font-size:12.4px;">${ui.esc(opt.label)}</span>
                        </button>`;
                    }).join('')}
                  </div>
                </div>`;
            }).join('')}
          </section>
        `;
      }).join('');

      container.innerHTML = `
        <div class="tool-grid">
          <div class="tool-main-col">
            <section class="card" style="padding:12px 16px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
              <div style="font-size:12.8px;color:var(--text-secondary);">
                Chấm nhanh <strong>11 mục (15 tiểu mục)</strong> theo nguyên tắc: <em>chấm cái thấy đầu tiên, không tập dượt cho bệnh nhân</em>.
              </div>
              <div class="toolbar-group">
                ${state['1a'] === 3
                  ? '<button type="button" id="nihssComaBtn" class="btn btn-secondary btn-sm">Áp dụng quy tắc Hôn mê (1a=3)</button>'
                  : ''}
                <button type="button" id="nihssResetBtn" class="btn btn-danger-soft btn-sm">Làm lại</button>
              </div>
            </section>
            ${groupsHtml}
          </div>

          <aside class="summary-column">
            ${ui.renderResultHero({
              title: 'Tổng điểm NIHSS',
              bigText: `${total} / 42`,
              subText: `${sev.label} (${sev.range})${unItems.length ? ` • Có ${unItems.length} mục UN` : ''}`,
              tier: sev.tier,
              pillText: total >= 6 ? 'Đạt ngưỡng EVT (≥ 6)' : sev.range,
              metrics: [
                { label: 'Ý thức (1a–1c)', value: `${domains.consciousness}đ` },
                { label: 'TK sọ (2–4)', value: `${domains.cranial}đ` },
                { label: 'Vận động (5–7)', value: `${domains.motor}đ` },
                { label: 'Cảm giác/NN/BQ', value: `${domains.language}đ` }
              ]
            })}

            ${alerts.length
              ? `<section class="card"><div class="card-header"><h2 class="card-title">Gợi ý lâm sàng &amp; CĐHA</h2></div><div class="card-body">${alerts.map((a) => `<div class="clinical-alert" style="margin-top:0;margin-bottom:8px;">${a}</div>`).join('')}</div></section>`
              : ''}

            <section class="card">
              <div class="card-header"><h2 class="card-title">Phân độ mức độ nặng NIHSS</h2></div>
              <div class="card-body" style="padding:12px;">
                <table class="matrix-table">
                  <thead><tr><th>Điểm</th><th>Mức độ</th></tr></thead>
                  <tbody>
                    <tr class="${total === 0 ? 'row-active' : ''}"><td><strong>0</strong></td><td>Không triệu chứng</td></tr>
                    <tr class="${total >= 1 && total <= 4 ? 'row-active' : ''}"><td><strong>1 – 4</strong></td><td>Nhẹ</td></tr>
                    <tr class="${total >= 5 && total <= 15 ? 'row-active' : ''}"><td><strong>5 – 15</strong></td><td>Trung bình</td></tr>
                    <tr class="${total >= 16 && total <= 20 ? 'row-active' : ''}"><td><strong>16 – 20</strong></td><td>Trung bình – nặng</td></tr>
                    <tr class="${total >= 21 ? 'row-active' : ''}"><td><strong>21 – 42</strong></td><td>Nặng</td></tr>
                  </tbody>
                </table>
              </div>
            </section>

            ${ui.renderReportCard({ idPrefix: 'nihss', text: report })}
          </aside>
        </div>

        <section class="card reference-section">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-tab="refs" role="tab">Tài liệu tham khảo</button>
          </div>
          <div class="tab-panel active" data-panel="refs">
            <ol class="ref-list">
              <li>Brott T, Adams HP Jr, Olinger CP, et al. Measurements of acute cerebral infarction: a clinical examination scale. <em>Stroke</em>. 1989;20(7):864–870.</li>
              <li>Bộ Y tế Việt Nam — Quyết định số 5331/QĐ-BYT (2020) Hướng dẫn chẩn đoán và xử trí đột quỵ não &amp; Khuyến cáo AHA/ASA, ESO.</li>
            </ol>
          </div>
        </section>
      `;

      container.querySelectorAll('[data-nihss-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-nihss-id');
          const raw = btn.getAttribute('data-nihss-val');
          state[id] = raw === 'UN' ? 'UN' : Number(raw);
          render();
        });
      });

      const comaBtn = container.querySelector('#nihssComaBtn');
      if (comaBtn) comaBtn.addEventListener('click', applyComaRule);

      const resetBtn = container.querySelector('#nihssResetBtn');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          NIHSS_ITEMS.forEach((it) => { state[it.id] = 0; });
          render();
          ctx.showToast('Đã đặt lại thang điểm NIHSS về 0/42');
        });
      }

      ui.bindReportCard(container, 'nihss', ctx, 'Đã sao chép kết quả NIHSS');
      ui.bindTabs(container);
    }

    render();
  }

  global.MedTools.register({
    id: 'nihss',
    name: 'Thang điểm NIHSS (Đánh giá mức độ nặng đột quỵ)',
    shortName: 'NIHSS (0–42)',
    category: 'Thần kinh • Đột quỵ',
    description: '11 mục (15 tiểu mục) đột quỵ cấp & ngưỡng EVT/LVO',
    modalities: ['CT', 'MRI'],
    keywords: ['nihss', 'lam sang', 'dot quy', 'stroke', 'liet', 'lvo', 'evt'],
    status: 'ready',
    mount: mountNihssTool
  });
})(window);
