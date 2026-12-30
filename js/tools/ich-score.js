/**
 * Thang điểm ICH Score (Hemphill et al., Stroke 2001) + Máy tính thể tích khối máu tụ ABC/2
 */
(function (global) {
  'use strict';

  const MORTALITY_30D = {
    0: { pct: '0%', tier: 'good', label: 'Nguy cơ thấp' },
    1: { pct: '13%', tier: 'good', label: 'Nguy cơ nhẹ' },
    2: { pct: '26%', tier: 'mod', label: 'Nguy cơ trung bình' },
    3: { pct: '72%', tier: 'large', label: 'Nguy cơ cao' },
    4: { pct: '97%', tier: 'severe', label: 'Nguy cơ rất cao' },
    5: { pct: '100%', tier: 'severe', label: 'Tiên lượng cực nặng' },
    6: { pct: '100%', tier: 'severe', label: 'Tiên lượng cực nặng' }
  };

  function calcAbc2Volume(aMm, bMm, cMm) {
    if (!(aMm > 0 && bMm > 0 && cMm > 0)) return 0;
    return (aMm * bMm * cMm) / 2000;
  }

  function mountIchTool(container, ctx) {
    const ui = global.MedUI;
    const state = {
      gcs: 0,           // 0 (13-15), 1 (5-12), 2 (3-4)
      volLarge: false,  // false (<30 mL), true (>=30 mL)
      ivh: false,
      infratentorial: false,
      age80: false,
      cMode: 'mm',      // 'mm' | 'slices'
      a: '',
      b: '',
      c: '',
      slices: '',
      thicknessMm: '5'
    };

    function getComputedVolume() {
      const a = ui.setSafeNum(state.a);
      const b = ui.setSafeNum(state.b);
      let c = 0;
      if (state.cMode === 'mm') {
        c = ui.setSafeNum(state.c);
      } else {
        c = ui.setSafeNum(state.slices) * ui.setSafeNum(state.thicknessMm);
      }
      return { a, b, c, vol: calcAbc2Volume(a, b, c) };
    }

    function getTotalScore() {
      return state.gcs + (state.volLarge ? 1 : 0) + (state.ivh ? 1 : 0) + (state.infratentorial ? 1 : 0) + (state.age80 ? 1 : 0);
    }

    function buildReport(score, meta, volInfo) {
      const gcsText = state.gcs === 0 ? '13–15 (0 điểm)' : state.gcs === 1 ? '5–12 (+1 điểm)' : '3–4 (+2 điểm)';
      const volStr = volInfo.vol > 0
        ? `≈ ${volInfo.vol.toFixed(1)} mL (ABC/2: ${volInfo.a} × ${volInfo.b} × ${volInfo.c.toFixed(1)} mm / 2000)`
        : (state.volLarge ? '≥ 30 mL' : '< 30 mL');
      return [
        `ĐÁNH GIÁ THANG ĐIỂM ICH SCORE — XUẤT HUYẾT NỘI SỌ NGUYÊN PHÁT`,
        `- Tổng điểm ICH Score: ${score}/6 điểm (Tiên lượng tử vong 30 ngày theo Hemphill 2001: ~${meta.pct})`,
        `- Glasgow (GCS): ${gcsText}`,
        `- Thể tích khối máu tụ: ${volStr} (${state.volLarge ? '+1 điểm' : '0 điểm'})`,
        `- Xuất huyết não thất (IVH): ${state.ivh ? 'Có (+1 điểm)' : 'Không (0 điểm)'}`,
        `- Vị trí dưới lều (tiểu não / thân não): ${state.infratentorial ? 'Có (+1 điểm)' : 'Không / trên lều (0 điểm)'}`,
        `- Tuổi ≥ 80: ${state.age80 ? 'Có (+1 điểm)' : 'Không (0 điểm)'}`
      ].join('\n');
    }

    function render() {
      const volInfo = getComputedVolume();
      const score = getTotalScore();
      const meta = MORTALITY_30D[score] || MORTALITY_30D[6];
      const report = buildReport(score, meta, volInfo);

      ctx.setLivePill(`<span style="color:${ui.tierColorVar(meta.tier)};">ICH Score: ${score}/6</span><span style="color:var(--text-muted);font-weight:500;">• Tử vong 30n ~${meta.pct}</span>`);

      container.innerHTML = `
        <div class="tool-grid">
          <div class="tool-main-col">
            <section class="card">
              <div class="card-header">
                <h2 class="card-title">1. Thang điểm Glasgow (GCS) &amp; Đặc điểm lâm sàng</h2>
                <button type="button" id="ichResetBtn" class="btn btn-danger-soft btn-sm">Làm lại</button>
              </div>
              <div class="form-section">
                <div class="form-section-title">Điểm Glasgow khi nhập viện</div>
                <div class="option-grid compact">
                  ${[
                    { v: 0, t: 'GCS 13 – 15', s: 'Nhẹ / tỉnh táo', p: '0 điểm' },
                    { v: 1, t: 'GCS 5 – 12', s: 'Trung bình đến nặng', p: '+1 điểm' },
                    { v: 2, t: 'GCS 3 – 4', s: 'Hôn mê sâu', p: '+2 điểm' }
                  ]
                    .map(
                      (o) => `
                    <button type="button" class="option-card ${state.gcs === o.v ? 'is-selected' : ''}" data-gcs="${o.v}">
                      <span class="option-card-head">
                        <span class="option-card-title">${o.t}</span>
                        <span class="pt-badge">${o.p}</span>
                      </span>
                      <span class="option-card-sub">${o.s}</span>
                    </button>`
                    )
                    .join('')}
                </div>
              </div>

              <div class="form-section">
                <div class="form-section-title">
                  <span>2. Tính nhanh thể tích khối máu tụ theo công thức ABC/2</span>
                  <div class="segmented">
                    <button type="button" data-cmode="mm" class="${state.cMode === 'mm' ? 'active' : ''}">Nhập C (mm)</button>
                    <button type="button" data-cmode="slices" class="${state.cMode === 'slices' ? 'active' : ''}">Theo số lát cắt</button>
                  </div>
                </div>
                <p class="form-hint">A: đường kính lớn nhất (mm) • B: đường kính vuông góc với A trên cùng lát cắt (mm) • C: chiều cao khối máu tụ (mm).</p>
                <div class="num-input-grid">
                  <div class="num-field">
                    <label for="ichA">Đường kính A</label>
                    <div class="num-field-wrap">
                      <input id="ichA" type="number" step="1" min="0" placeholder="0" value="${ui.esc(state.a)}" />
                      <span class="num-field-unit">mm</span>
                    </div>
                  </div>
                  <div class="num-field">
                    <label for="ichB">Đường kính B (⊥ A)</label>
                    <div class="num-field-wrap">
                      <input id="ichB" type="number" step="1" min="0" placeholder="0" value="${ui.esc(state.b)}" />
                      <span class="num-field-unit">mm</span>
                    </div>
                  </div>
                  ${state.cMode === 'mm'
                    ? `<div class="num-field">
                        <label for="ichC">Chiều cao C</label>
                        <div class="num-field-wrap">
                          <input id="ichC" type="number" step="1" min="0" placeholder="0" value="${ui.esc(state.c)}" />
                          <span class="num-field-unit">mm</span>
                        </div>
                      </div>`
                    : `<div class="num-field">
                        <label for="ichSlices">Số lát cắt có máu tụ</label>
                        <div class="num-field-wrap">
                          <input id="ichSlices" type="number" step="0.5" min="0" placeholder="0" value="${ui.esc(state.slices)}" />
                          <span class="num-field-unit">lát</span>
                        </div>
                      </div>
                      <div class="num-field">
                        <label for="ichThick">Bề dày lát cắt</label>
                        <div class="num-field-wrap">
                          <input id="ichThick" type="number" step="0.5" min="0.5" placeholder="5" value="${ui.esc(state.thicknessMm)}" />
                          <span class="num-field-unit">mm</span>
                        </div>
                      </div>`}
                </div>

                <div class="inline-calc-bar">
                  <span>Thể tích ước tính (<strong>V = A×B×C / 2000</strong>):</span>
                  <span id="ichVolDisplay" class="inline-calc-val" style="color:${volInfo.vol >= 30 ? 'var(--score-severe)' : 'var(--accent)'};">
                    ${volInfo.vol > 0 ? `${volInfo.vol.toFixed(1)} mL ${volInfo.vol >= 30 ? '(≥ 30 mL)' : '(< 30 mL)'}` : '— mL'}
                  </span>
                </div>

                <div style="margin-top:10px;">
                  <div class="option-grid compact">
                    <button type="button" class="option-card ${!state.volLarge ? 'is-selected' : ''}" data-vol="0">
                      <span class="option-card-head"><span class="option-card-title">Thể tích &lt; 30 mL</span><span class="pt-badge">0 điểm</span></span>
                    </button>
                    <button type="button" class="option-card ${state.volLarge ? 'is-selected' : ''}" data-vol="1">
                      <span class="option-card-head"><span class="option-card-title">Thể tích ≥ 30 mL</span><span class="pt-badge">+1 điểm</span></span>
                    </button>
                  </div>
                </div>
              </div>

              <div class="form-section">
                <div class="form-section-title">3. Các yếu tố hình ảnh &amp; Tuổi bệnh nhân</div>
                <div class="check-list">
                  <button type="button" class="check-item is-danger ${state.ivh ? 'is-selected' : ''}" data-toggle="ivh">
                    <span class="check-item-left">
                      <span class="check-box">${state.ivh ? '✓' : ''}</span>
                      <span>
                        <div class="check-text-title">Xuất huyết não thất (IVH)</div>
                        <div class="check-text-sub">Có máu tràn vào hệ thống não thất trên phim CT sọ não</div>
                      </span>
                    </span>
                    <span class="pt-badge">+1 điểm</span>
                  </button>

                  <button type="button" class="check-item is-danger ${state.infratentorial ? 'is-selected' : ''}" data-toggle="infratentorial">
                    <span class="check-item-left">
                      <span class="check-box">${state.infratentorial ? '✓' : ''}</span>
                      <span>
                        <div class="check-text-title">Khởi phát dưới lều (Infratentorial)</div>
                        <div class="check-text-sub">Khối máu tụ nguyên phát nằm tại tiểu não hoặc thân não</div>
                      </span>
                    </span>
                    <span class="pt-badge">+1 điểm</span>
                  </button>

                  <button type="button" class="check-item is-danger ${state.age80 ? 'is-selected' : ''}" data-toggle="age80">
                    <span class="check-item-left">
                      <span class="check-box">${state.age80 ? '✓' : ''}</span>
                      <span>
                        <div class="check-text-title">Tuổi ≥ 80 tuổi</div>
                        <div class="check-text-sub">Bệnh nhân từ 80 tuổi trở lên tại thời điểm nhập viện</div>
                      </span>
                    </span>
                    <span class="pt-badge">+1 điểm</span>
                  </button>
                </div>
              </div>
            </section>
          </div>

          <aside class="summary-column">
            ${ui.renderResultHero({
              title: 'Tổng điểm ICH Score (Hemphill 2001)',
              bigText: `${score} / 6`,
              subText: `Phân nhóm: ${meta.label} • Tỷ lệ tử vong trong 30 ngày khoảng ${meta.pct}.`,
              tier: meta.tier,
              pillText: `Tử vong 30 ngày: ${meta.pct}`,
              metrics: [
                { label: 'Thể tích ABC/2', value: volInfo.vol > 0 ? `${volInfo.vol.toFixed(1)} mL` : (state.volLarge ? '≥ 30 mL' : '< 30 mL'), color: state.volLarge ? 'var(--score-severe)' : 'var(--score-good)' },
                { label: 'IVH / Dưới lều', value: `${state.ivh ? 'IVH+' : 'IVH−'} • ${state.infratentorial ? 'Dưới lều' : 'Trên lều'}` }
              ]
            })}

            <section class="card">
              <div class="card-header"><h2 class="card-title">Tỷ lệ tử vong 30 ngày theo điểm ICH</h2></div>
              <div class="card-body" style="padding:12px;">
                <table class="matrix-table">
                  <thead><tr><th>Điểm</th><th>0</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th></tr></thead>
                  <tbody>
                    <tr>
                      <th>Tử vong 30n</th>
                      ${[0, 1, 2, 3, 4, 5, 6]
                        .map((s) => `<td class="${score === s ? 'cell-active' : ''}">${MORTALITY_30D[s].pct}</td>`)
                        .join('')}
                    </tr>
                  </tbody>
                </table>
                <div class="clinical-alert">
                  <strong>Khuyến cáo AHA/ASA:</strong> Thang điểm ICH Score dùng để phân tầng nguy cơ và trao đổi tiên lượng chuẩn hóa; <strong>không</strong> dùng đơn độc trong 24–48 giờ đầu để quyết định ngưng điều trị (tránh sai lệch <em>self-fulfilling prophecy</em>).
                </div>
              </div>
            </section>

            ${ui.renderReportCard({ idPrefix: 'ich', text: report })}
          </aside>
        </div>

        <section class="card reference-section">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-tab="abc" role="tab">Lưu ý đo ABC/2</button>
            <button type="button" class="tab-btn" data-tab="refs" role="tab">Tài liệu tham khảo</button>
          </div>
          <div class="tab-panel active" data-panel="abc">
            <div class="guide-grid">
              <div class="guide-card">
                <h4>Quy tắc hiệu chỉnh số lát cắt (Kothari 1996)</h4>
                <ul>
                  <li>Lát cắt có diện tích máu tụ <strong>&gt; 75%</strong> so với lát lớn nhất → tính <strong>1 lát</strong>.</li>
                  <li>Lát cắt có diện tích từ <strong>25% – 75%</strong> → tính <strong>0,5 lát</strong>.</li>
                  <li>Lát cắt có diện tích <strong>&lt; 25%</strong> → <strong>không tính</strong> (0 lát).</li>
                </ul>
              </div>
              <div class="guide-card">
                <h4>Sai số cần lưu ý</h4>
                <ul>
                  <li>Công thức ABC/2 chính xác nhất với khối máu tụ hình bầu dục/tròn; có thể ước lượng hơi cao với khối máu tụ rất méo mó hoặc liên quan dùng thuốc chống đông.</li>
                  <li>Đo trực tiếp trên PACS theo đơn vị <code>mm</code>, sau đó chia <code>2000</code> để quy đổi chính xác sang thể tích <code>mL</code> (<code>cm³</code>).</li>
                </ul>
              </div>
            </div>
          </div>
          <div class="tab-panel" data-panel="refs">
            <ol class="ref-list">
              <li>Hemphill JC 3rd, Bonovich DC, Besmertis L, Manley GT, Johnston SC. The ICH score: a simple, reliable grading scale for intracerebral hemorrhage. <em>Stroke</em>. 2001;32(4):891–897.</li>
              <li>Kothari RU, Brott T, Broderick JP, et al. The ABCs of measuring intracerebral hemorrhage volumes. <em>Stroke</em>. 1996;27(8):1304–1305.</li>
              <li>AHA/ASA Guideline for the Management of Patients With Spontaneous Intracerebral Hemorrhage (2022).</li>
            </ol>
          </div>
        </section>
      `;

      // Bindings
      container.querySelectorAll('[data-gcs]').forEach((b) => {
        b.addEventListener('click', () => {
          state.gcs = Number(b.getAttribute('data-gcs'));
          render();
        });
      });
      container.querySelectorAll('[data-vol]').forEach((b) => {
        b.addEventListener('click', () => {
          state.volLarge = b.getAttribute('data-vol') === '1';
          render();
        });
      });
      container.querySelectorAll('[data-toggle]').forEach((b) => {
        b.addEventListener('click', () => {
          const k = b.getAttribute('data-toggle');
          state[k] = !state[k];
          render();
        });
      });
      container.querySelectorAll('[data-cmode]').forEach((b) => {
        b.addEventListener('click', () => {
          state.cMode = b.getAttribute('data-cmode');
          render();
        });
      });

      const handleVolInput = () => {
        const aEl = container.querySelector('#ichA');
        const bEl = container.querySelector('#ichB');
        const cEl = container.querySelector('#ichC');
        const sEl = container.querySelector('#ichSlices');
        const tEl = container.querySelector('#ichThick');
        if (aEl) state.a = aEl.value;
        if (bEl) state.b = bEl.value;
        if (cEl) state.c = cEl.value;
        if (sEl) state.slices = sEl.value;
        if (tEl) state.thicknessMm = tEl.value;

        const vi = getComputedVolume();
        const prevLarge = state.volLarge;
        if (vi.vol > 0) {
          state.volLarge = vi.vol >= 30;
        }
        // Update live display without losing focus
        const disp = container.querySelector('#ichVolDisplay');
        if (disp) {
          disp.style.color = vi.vol >= 30 ? 'var(--score-severe)' : 'var(--accent)';
          disp.textContent = vi.vol > 0 ? `${vi.vol.toFixed(1)} mL ${vi.vol >= 30 ? '(≥ 30 mL)' : '(< 30 mL)'}` : '— mL';
        }
        if (prevLarge !== state.volLarge) {
          const activeId = document.activeElement ? document.activeElement.id : null;
          render();
          if (activeId) {
            const restored = container.querySelector('#' + activeId);
            if (restored) {
              restored.focus();
              const len = restored.value.length;
              try { restored.setSelectionRange(len, len); } catch (e) {}
            }
          }
        } else {
          // Still update report & top summary volume text
          const ta = container.querySelector('#ichReportOutput');
          const sc = getTotalScore();
          const mt = MORTALITY_30D[sc] || MORTALITY_30D[6];
          if (ta) ta.value = buildReport(sc, mt, vi);
        }
      };

      ['#ichA', '#ichB', '#ichC', '#ichSlices', '#ichThick'].forEach((sel) => {
        const el = container.querySelector(sel);
        if (el) el.addEventListener('input', handleVolInput);
      });

      const resetBtn = container.querySelector('#ichResetBtn');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          state.gcs = 0;
          state.volLarge = false;
          state.ivh = false;
          state.infratentorial = false;
          state.age80 = false;
          state.a = '';
          state.b = '';
          state.c = '';
          state.slices = '';
          state.thicknessMm = '5';
          render();
          ctx.showToast('Đã đặt lại thang điểm ICH Score');
        });
      }

      ui.bindReportCard(container, 'ich', ctx, 'Đã sao chép kết quả ICH Score');
      ui.bindTabs(container);
    }

    render();
  }

  global.MedTools.register({
    id: 'ich-score',
    name: 'Thang điểm ICH Score (Xuất huyết nội sọ)',
    shortName: 'ICH Score + ABC/2',
    category: 'Thần kinh • Đột quỵ',
    description: 'Tiên lượng tử vong 30 ngày & tính thể tích ABC/2',
    keywords: ['ich', 'xuat huyet nao', 'abc/2', 'gcs', 'hemphill', 'mau tu'],
    status: 'ready',
    mount: mountIchTool
  });
})(window);
