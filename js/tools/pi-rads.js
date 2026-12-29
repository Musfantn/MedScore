/**
 * ACR PI-RADS v2.1 — MRI tuyến tiền liệt (Vùng ngoại vi PZ, vùng chuyển tiếp TZ & PSAD)
 */
(function (global) {
  'use strict';

  const DWI_DESC = {
    1: 'Bình thường trên ADC và DWI b cao.',
    2: 'Giảm tín hiệu mờ dạng đường / hình chêm trên ADC.',
    3: 'Giảm tín hiệu khu trú mức độ vừa trên ADC và/hoặc tăng nhẹ–vừa trên DWI b cao (không quá rõ cả hai).',
    4: 'Giảm tín hiệu rõ trên ADC & tăng rõ trên DWI b cao; kích thước < 1,5 cm.',
    5: 'Tương tự điểm 4 nhưng kích thước ≥ 1,5 cm hoặc có xâm lấn ngoài vỏ bao (EPE).'
  };

  const T2_TZ_DESC = {
    1: 'Nốt tăng sản lành tính (BPH) có vỏ bao hoàn chỉnh / nhu mô TZ bình thường.',
    2: 'Nốt có vỏ bao không hoàn chỉnh hoặc không điển hình ("nốt không điển hình" — v2.1).',
    3: 'Tín hiệu không đồng nhất, bờ mờ, không xếp được vào 2, 4 hay 5.',
    4: 'Khối giảm tín hiệu T2 dạng thấu kính / không rõ vỏ bao, đồng nhất vừa; < 1,5 cm.',
    5: 'Tương tự điểm 4 nhưng kích thước ≥ 1,5 cm hoặc có xâm lấn ngoài vỏ bao (EPE).'
  };

  const PIRADS_META = {
    1: { label: 'Rất thấp (Very low)', tier: 'good', desc: 'Khả năng ung thư có ý nghĩa lâm sàng rất khó xảy ra.' },
    2: { label: 'Thấp (Low)', tier: 'good', desc: 'Khả năng ung thư có ý nghĩa lâm sàng thấp.' },
    3: { label: 'Trung bình / Không rõ ràng (Equivocal)', tier: 'mod', desc: 'Cân nhắc sinh thiết dựa vào mật độ PSA (PSAD ≥ 0,15 ng/mL²), tiền sử & theo dõi.' },
    4: { label: 'Cao (High)', tier: 'large', desc: 'Có khả năng cao ung thư tuyến tiền liệt có ý nghĩa lâm sàng — khuyến cáo sinh thiết định hướng MRI.' },
    5: { label: 'Rất cao (Very high)', tier: 'severe', desc: 'Rất chắc chắn ung thư có ý nghĩa lâm sàng — khuyến cáo sinh thiết nhắm đích & đánh giá giai đoạn.' }
  };

  function calcPiRadsV21(state) {
    let score = 1;
    let ruleNote = '';
    if (state.zone === 'pz') {
      score = state.dwi;
      if (state.dwi === 3) {
        if (state.dce === 'pos') {
          score = 4;
          ruleNote = 'PZ: DWI 3 + DCE (+) → nâng bậc lên PI-RADS 4.';
        } else {
          score = 3;
          ruleNote = 'PZ: DWI 3 + DCE (−) → giữ nguyên PI-RADS 3.';
        }
      } else {
        ruleNote = 'PZ: DWI là chuỗi xung chủ đạo (DCE không thay đổi điểm).';
      }
    } else {
      // TZ — T2W dominant with v2.1 2+1 and 3+1 upgrade rules
      score = state.t2;
      if (state.t2 === 2 && state.dwi >= 4) {
        score = 3;
        ruleNote = 'TZ (Quy tắc 2+1 v2.1): T2W = 2 + DWI ≥ 4 → nâng bậc lên PI-RADS 3.';
      } else if (state.t2 === 3 && state.dwi === 5) {
        score = 4;
        ruleNote = 'TZ (Quy tắc 3+1 v2.1): T2W = 3 + DWI = 5 → nâng bậc lên PI-RADS 4.';
      } else {
        ruleNote = 'TZ: T2W là chuỗi xung chủ đạo.';
      }
    }

    if ((state.sizeGe15 || state.epe) && score === 4) {
      score = 5;
      ruleNote += ' (Nâng 4 → 5 do kích thước ≥ 1,5 cm hoặc EPE.)';
    }
    return { score, ruleNote };
  }

  function renderProstateSVG(activeZone) {
    const pzFill = activeZone === 'pz' ? 'rgba(56,189,248,0.45)' : 'rgba(56,189,248,0.14)';
    const tzFill = activeZone === 'tz' ? 'rgba(245,158,11,0.48)' : 'rgba(245,158,11,0.16)';
    return `
      <div class="mini-svg-card">
        <svg viewBox="0 0 240 185" xmlns="http://www.w3.org/2000/svg" aria-label="Sơ đồ phân vùng tuyến tiền liệt PZ và TZ">
          <text x="120" y="16" font-size="10" font-weight="700" fill="#94a3b8" text-anchor="middle">TRƯỚC (A)</text>
          <text x="120" y="177" font-size="10" font-weight="700" fill="#94a3b8" text-anchor="middle">SAU / TRỰC TRÀNG (P)</text>

          <!-- Peripheral Zone (PZ) -->
          <path data-pz-click="pz" style="cursor:pointer;" d="M 48,78 C 44,126 78,154 120,154 C 162,154 196,126 192,78 C 190,62 182,50 170,44 L 154,68 C 162,102 146,126 120,128 C 94,126 78,102 86,68 L 70,44 C 58,50 50,62 48,78 Z" fill="${pzFill}" stroke="${activeZone === 'pz' ? '#38bdf8' : 'rgba(125,211,252,0.55)'}" stroke-width="${activeZone === 'pz' ? '2.5' : '1.4'}"/>

          <!-- Transition Zone (TZ) -->
          <ellipse data-pz-click="tz" style="cursor:pointer;" cx="120" cy="78" rx="44" ry="42" fill="${tzFill}" stroke="${activeZone === 'tz' ? '#facc15' : 'rgba(250,204,21,0.55)'}" stroke-width="${activeZone === 'tz' ? '2.5' : '1.4'}"/>

          <!-- Urethra -->
          <circle cx="120" cy="86" r="6" fill="#0f172a" stroke="#94a3b8" stroke-width="1.2"/>

          <text x="120" y="64" font-size="11.5" font-weight="800" fill="#f8fafc" text-anchor="middle" pointer-events="none">TZ</text>
          <text x="120" y="144" font-size="11.5" font-weight="800" fill="#f8fafc" text-anchor="middle" pointer-events="none">PZ</text>
        </svg>
        <div class="mini-svg-caption">Nhấp trực tiếp vào <strong>PZ</strong> (ngoại vi — DWI chủ đạo) hoặc <strong>TZ</strong> (chuyển tiếp — T2W chủ đạo)</div>
      </div>
    `;
  }

  function mountPiRadsTool(container, ctx) {
    const ui = global.MedUI;
    const state = {
      zone: 'pz', // 'pz' | 'tz'
      t2: 3,
      dwi: 3,
      dce: 'neg', // 'neg' | 'pos'
      sizeGe15: false,
      epe: false,
      psa: '',
      pl: '', pw: '', ph: ''
    };

    function getPsadInfo() {
      const l = ui.setSafeNum(state.pl);
      const w = ui.setSafeNum(state.pw);
      const h = ui.setSafeNum(state.ph);
      const psa = ui.setSafeNum(state.psa);
      const vol = l > 0 && w > 0 && h > 0 ? l * w * h * 0.52 : 0;
      const psad = vol > 0 && psa > 0 ? psa / vol : 0;
      return { vol, psad, psa };
    }

    function render() {
      const { score, ruleNote } = calcPiRadsV21(state);
      const meta = PIRADS_META[score];
      const pi = getPsadInfo();

      ctx.setLivePill(`<span style="color:${ui.tierColorVar(meta.tier)};">PI-RADS ${score}</span><span style="color:var(--text-muted);font-weight:500;">• ${state.zone.toUpperCase()}</span>`);

      const report = [
        `ĐÁNH GIÁ MRI TUYẾN TIỀN LIỆT THEO ACR PI-RADS v2.1`,
        `- Phân vùng tổn thương: ${state.zone === 'pz' ? 'Vùng ngoại vi (PZ)' : 'Vùng chuyển tiếp (TZ)'}`,
        `- Điểm thành phần: ${state.zone === 'tz' ? `T2W = ${state.t2} • ` : ''}DWI/ADC = ${state.dwi}${state.zone === 'pz' ? ` • DCE = ${state.dce === 'pos' ? 'Dương tính (+)' : 'Âm tính (−)'}` : ''}`,
        `- Kết luận: PI-RADS ${score} — ${meta.label}`,
        `- Cơ sở quy tắc: ${ruleNote}`,
        pi.vol > 0 ? `- Thể tích tuyến tiền liệt (0,52 × L×W×H): ${pi.vol.toFixed(1)} mL${pi.psad > 0 ? ` • PSAD = ${pi.psad.toFixed(2)} ng/mL²${pi.psad >= 0.15 ? ' (≥ 0,15 — nguy cơ cao)' : ''}` : ''}` : '',
        `- Khuyến cáo: ${meta.desc}`
      ].filter(Boolean).join('\n');

      container.innerHTML = `
        <div class="tool-grid">
          <div class="tool-main-col">
            <section class="card">
              <div class="card-header">
                <h2 class="card-title">Đánh giá tổn thương — ACR PI-RADS v2.1</h2>
                <div class="segmented">
                  <button type="button" data-pzone="pz" class="${state.zone === 'pz' ? 'active' : ''}">Ngoại vi (PZ)</button>
                  <button type="button" data-pzone="tz" class="${state.zone === 'tz' ? 'active' : ''}">Chuyển tiếp (TZ)</button>
                </div>
              </div>

              ${state.zone === 'tz'
                ? `<div class="form-section">
                    <div class="form-section-title">1. Điểm T2W (Chuỗi xung chủ đạo vùng chuyển tiếp TZ)</div>
                    <div class="check-list">
                      ${[1, 2, 3, 4, 5].map(
                        (v) => `
                        <button type="button" class="option-card ${state.t2 === v ? 'is-selected' : ''}" data-t2="${v}">
                          <span class="option-card-head"><span class="option-card-title">T2W = ${v}</span><span class="pt-badge">${v}</span></span>
                          <span class="option-card-sub">${ui.esc(T2_TZ_DESC[v])}</span>
                        </button>`
                      ).join('')}
                    </div>
                  </div>`
                : ''}

              <div class="form-section">
                <div class="form-section-title">${state.zone === 'pz' ? '1. Điểm DWI / ADC (Chuỗi xung chủ đạo vùng ngoại vi PZ)' : '2. Điểm DWI / ADC (Áp dụng quy tắc nâng bậc 2+1 & 3+1)'}</div>
                <div class="check-list">
                  ${[1, 2, 3, 4, 5].map(
                    (v) => `
                    <button type="button" class="option-card ${state.dwi === v ? 'is-selected' : ''}" data-dwi="${v}">
                      <span class="option-card-head"><span class="option-card-title">DWI = ${v}</span><span class="pt-badge">${v}</span></span>
                      <span class="option-card-sub">${ui.esc(DWI_DESC[v])}</span>
                    </button>`
                  ).join('')}
                </div>
              </div>

              ${state.zone === 'pz'
                ? `<div class="form-section">
                    <div class="form-section-title">2. Động học tiêm thuốc (DCE — Chỉ dùng khi DWI = 3)</div>
                    <div class="option-grid">
                      <button type="button" class="option-card ${state.dce === 'neg' ? 'is-selected' : ''}" data-dce="neg">
                        <span class="option-card-title">DCE Âm tính (−)</span>
                        <span class="option-card-sub">Không ngấm thuốc sớm khu trú hoặc ngấm lan tỏa.</span>
                      </button>
                      <button type="button" class="option-card ${state.dce === 'pos' ? 'is-selected' : ''}" data-dce="pos">
                        <span class="option-card-title">DCE Dương tính (+)</span>
                        <span class="option-card-sub">Ngấm thuốc khu trú sớm hơn/cùng lúc với mô lành, tương ứng ổ trên DWI/T2W.</span>
                      </button>
                    </div>
                  </div>`
                : ''}

              <div class="form-section">
                <div class="form-section-title">3. Tiêu chí nâng bậc 4 → 5</div>
                <div class="check-list">
                  <button type="button" class="check-item is-danger ${state.sizeGe15 ? 'is-selected' : ''}" id="prSizeBtn">
                    <span class="check-item-left"><span class="check-box">${state.sizeGe15 ? '✓' : ''}</span><span class="check-text-title">Kích thước tổn thương ≥ 15 mm (1,5 cm)</span></span>
                    <span class="pt-badge">→ 5</span>
                  </button>
                  <button type="button" class="check-item is-danger ${state.epe ? 'is-selected' : ''}" id="prEpeBtn">
                    <span class="check-item-left"><span class="check-box">${state.epe ? '✓' : ''}</span><span class="check-text-title">Xâm lấn ngoài vỏ bao (Extraprostatic Extension — EPE)</span></span>
                    <span class="pt-badge">→ 5</span>
                  </button>
                </div>
              </div>

              <div class="form-section">
                <div class="form-section-title">4. Tính mật độ PSA (PSAD — hỗ trợ quyết định sinh thiết ở PI-RADS 3)</div>
                <div class="num-input-grid">
                  <div class="num-field"><label for="prPsa">PSA toàn phần</label><div class="num-field-wrap"><input id="prPsa" type="number" step="0.1" min="0" value="${ui.esc(state.psa)}" /><span class="num-field-unit">ng/mL</span></div></div>
                  <div class="num-field"><label for="prL">Dài (L)</label><div class="num-field-wrap"><input id="prL" type="number" step="0.1" min="0" value="${ui.esc(state.pl)}" /><span class="num-field-unit">cm</span></div></div>
                  <div class="num-field"><label for="prW">Rộng (W)</label><div class="num-field-wrap"><input id="prW" type="number" step="0.1" min="0" value="${ui.esc(state.pw)}" /><span class="num-field-unit">cm</span></div></div>
                  <div class="num-field"><label for="prH">Cao (H)</label><div class="num-field-wrap"><input id="prH" type="number" step="0.1" min="0" value="${ui.esc(state.ph)}" /><span class="num-field-unit">cm</span></div></div>
                </div>
                <div class="inline-calc-bar">
                  <span>Thể tích: <strong class="inline-calc-val" id="prVolTxt">${pi.vol > 0 ? pi.vol.toFixed(1) + ' mL' : '—'}</strong></span>
                  <span>PSAD: <strong class="inline-calc-val" id="prPsadTxt" style="color:${pi.psad >= 0.15 ? 'var(--score-severe)' : 'var(--accent)'};">${pi.psad > 0 ? pi.psad.toFixed(2) + ' ng/mL²' : '—'}</strong></span>
                </div>
              </div>
            </section>
          </div>

          <aside class="summary-column">
            ${ui.renderResultHero({
              title: 'Kết quả ACR PI-RADS v2.1',
              bigText: `PI-RADS ${score}`,
              subText: `${meta.label} — ${meta.desc}`,
              tier: meta.tier,
              pillText: state.zone === 'pz' ? 'Vùng PZ (DWI)' : 'Vùng TZ (T2W)',
              metrics: [
                { label: 'Quy tắc áp dụng', value: ruleNote.split('→')[0].trim() }
              ]
            })}

            ${renderProstateSVG(state.zone)}

            ${ui.renderReportCard({ idPrefix: 'pr', text: report })}
          </aside>
        </div>
      `;

      container.querySelectorAll('[data-pzone], [data-pz-click]').forEach((b) => {
        b.addEventListener('click', () => {
          state.zone = b.getAttribute('data-pzone') || b.getAttribute('data-pz-click');
          render();
        });
      });
      container.querySelectorAll('[data-t2]').forEach((b) => b.addEventListener('click', () => { state.t2 = Number(b.getAttribute('data-t2')); render(); }));
      container.querySelectorAll('[data-dwi]').forEach((b) => b.addEventListener('click', () => { state.dwi = Number(b.getAttribute('data-dwi')); render(); }));
      container.querySelectorAll('[data-dce]').forEach((b) => b.addEventListener('click', () => { state.dce = b.getAttribute('data-dce'); render(); }));
      container.querySelector('#prSizeBtn').addEventListener('click', () => { state.sizeGe15 = !state.sizeGe15; render(); });
      container.querySelector('#prEpeBtn').addEventListener('click', () => { state.epe = !state.epe; render(); });

      ['#prPsa', '#prL', '#prW', '#prH'].forEach((sel) => {
        const el = container.querySelector(sel);
        if (el) {
          el.addEventListener('input', () => {
            if (sel === '#prPsa') state.psa = el.value;
            if (sel === '#prL') state.pl = el.value;
            if (sel === '#prW') state.pw = el.value;
            if (sel === '#prH') state.ph = el.value;
            const info = getPsadInfo();
            const vt = container.querySelector('#prVolTxt');
            const pt = container.querySelector('#prPsadTxt');
            if (vt) vt.textContent = info.vol > 0 ? info.vol.toFixed(1) + ' mL' : '—';
            if (pt) {
              pt.style.color = info.psad >= 0.15 ? 'var(--score-severe)' : 'var(--accent)';
              pt.textContent = info.psad > 0 ? info.psad.toFixed(2) + ' ng/mL²' : '—';
            }
          });
        }
      });

      ui.bindReportCard(container, 'pr', ctx, 'Đã sao chép kết quả PI-RADS v2.1');
    }

    render();
  }

  global.MedTools.register({
    id: 'pi-rads',
    name: 'ACR PI-RADS v2.1 (MRI Tuyến tiền liệt)',
    shortName: 'PI-RADS v2.1',
    category: 'Hệ thống RADS (ACR)',
    description: 'Quy tắc PZ/TZ (2+1, 3+1), EPE & tính mật độ PSAD',
    keywords: ['pi-rads', 'pirads', 'tuyen tien liet', 'prostate', 'mri', 'psad', 'acr'],
    status: 'ready',
    mount: mountPiRadsTool
  });
})(window);
