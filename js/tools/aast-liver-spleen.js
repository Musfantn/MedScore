/**
 * Thang phân độ AAST 2018 — Chấn thương Gan & Lách (có mạch máu & thoát mạch chủ động)
 */
(function (global) {
  'use strict';

  const LIVER_FINDINGS = [
    { id: 'lv_h1', group: 'Tụ máu (Hematoma)', label: 'Tụ máu dưới bao < 10% diện tích bề mặt', grade: 1 },
    { id: 'lv_l1', group: 'Đường rách (Laceration)', label: 'Rách bao gan, độ sâu nhu mô < 1 cm', grade: 1 },
    { id: 'lv_h2', group: 'Tụ máu (Hematoma)', label: 'Tụ máu dưới bao 10–50% diện tích hoặc tụ máu trong nhu mô < 10 cm', grade: 2 },
    { id: 'lv_l2', group: 'Đường rách (Laceration)', label: 'Đường rách sâu 1–3 cm, chiều dài < 10 cm', grade: 2 },
    { id: 'lv_h3', group: 'Tụ máu (Hematoma)', label: 'Tụ máu dưới bao > 50%, vỡ bao hoặc tụ máu nhu mô > 10 cm', grade: 3 },
    { id: 'lv_l3', group: 'Đường rách (Laceration)', label: 'Đường rách nhu mô sâu > 3 cm (bao gồm rách > 10 cm chiều dài)', grade: 3 },
    { id: 'lv_v3', group: 'Tổn thương mạch máu (Cập nhật 2018)', label: 'Chảy máu đang diễn tiến / giả phình / rò ĐTM còn KHU TRÚ trong nhu mô gan', grade: 3, danger: true },
    { id: 'lv_l4', group: 'Đường rách (Laceration)', label: 'Phá hủy nhu mô 25–75% một thùy gan hoặc 1–3 hạ phân thùy Couinaud', grade: 4, danger: true },
    { id: 'lv_v4', group: 'Tổn thương mạch máu (Cập nhật 2018)', label: 'Chảy máu đang diễn tiến XUYÊN QUA bao gan ra khoang phúc mạc', grade: 4, danger: true },
    { id: 'lv_l5', group: 'Đường rách (Laceration)', label: 'Phá hủy nhu mô > 75% một thùy gan', grade: 5, danger: true },
    { id: 'lv_v5', group: 'Tổn thương mạch máu (Cập nhật 2018)', label: 'Tổn thương tĩnh mạch cạnh gan (IVC sau gan / thân chính tĩnh mạch gan)', grade: 5, danger: true }
  ];

  const SPLEEN_FINDINGS = [
    { id: 'sp_h1', group: 'Tụ máu (Hematoma)', label: 'Tụ máu dưới bao < 10% diện tích bề mặt', grade: 1 },
    { id: 'sp_l1', group: 'Đường rách (Laceration)', label: 'Rách bao lách, độ sâu nhu mô < 1 cm', grade: 1 },
    { id: 'sp_h2', group: 'Tụ máu (Hematoma)', label: 'Tụ máu dưới bao 10–50% diện tích hoặc tụ máu trong nhu mô < 5 cm', grade: 2 },
    { id: 'sp_l2', group: 'Đường rách (Laceration)', label: 'Đường rách sâu 1–3 cm (chưa tổn thương mạch máu bè)', grade: 2 },
    { id: 'sp_h3', group: 'Tụ máu (Hematoma)', label: 'Tụ máu dưới bao > 50%, vỡ bao hoặc tụ máu nhu mô ≥ 5 cm', grade: 3 },
    { id: 'sp_l3', group: 'Đường rách (Laceration)', label: 'Đường rách sâu > 3 cm (hoặc lan vào mạch máu bè)', grade: 3 },
    { id: 'sp_l4', group: 'Đường rách (Laceration)', label: 'Rách liên quan mạch phân thùy / rốn lách gây mất tưới máu > 25% lách', grade: 4, danger: true },
    { id: 'sp_v4', group: 'Tổn thương mạch máu (Cập nhật 2018)', label: 'Bất kỳ tổn thương mạch máu nào (giả phình / rò ĐTM) hoặc chảy máu KHU TRÚ trong bao lách', grade: 4, danger: true },
    { id: 'sp_l5', group: 'Đường rách (Laceration)', label: 'Vỡ nát hoàn toàn nhu mô lách (Shattered spleen)', grade: 5, danger: true },
    { id: 'sp_v5', group: 'Tổn thương mạch máu (Cập nhật 2018)', label: 'Chảy máu đang diễn tiến VƯỢT RA NGOÀI bao lách vào khoang phúc mạc', grade: 5, danger: true }
  ];

  const ROMAN = { 0: 'Chưa tổn thương', 1: 'Độ I', 2: 'Độ II', 3: 'Độ III', 4: 'Độ IV', 5: 'Độ V' };

  function computeGrade(findingsList, selectedSet, multiUpgrade) {
    let maxGrade = 0;
    const picked = [];
    findingsList.forEach((f) => {
      if (selectedSet.has(f.id)) {
        picked.push(f);
        if (f.grade > maxGrade) maxGrade = f.grade;
      }
    });
    let upgraded = false;
    if (multiUpgrade && maxGrade > 0 && maxGrade < 3) {
      maxGrade = Math.min(3, maxGrade + 1);
      upgraded = true;
    }
    return { grade: maxGrade, picked, upgraded };
  }

  function getGradeMeta(organ, grade) {
    if (grade === 0) return { tier: 'neutral', mgmt: 'Chọn một hoặc nhiều dấu hiệu hình ảnh trên CT có tiêm thuốc cản quang.' };
    if (grade <= 2) return { tier: 'good', mgmt: 'Tổn thương nhẹ: Ưu tiên điều trị bảo tồn không phẫu thuật (NOM) nếu huyết động ổn định; theo dõi lâm sàng & công thức máu.' };
    if (grade === 3) return {
      tier: 'mod',
      mgmt: organ === 'liver'
        ? 'Tổn thương trung bình (hoặc có thoát mạch khu trú trong nhu mô gan): Cân nhắc nút mạch (angioembolization) nếu có giả phình/chảy máu đang diễn tiến; bảo tồn nếu huyết động ổn định.'
        : 'Tổn thương trung bình: Theo dõi sát huyết động; nếu ổn định có thể điều trị bảo tồn tại đơn vị có khả năng can thiệp mạch / ngoại khoa.'
    };
    if (grade === 4) return {
      tier: 'large',
      mgmt: organ === 'liver'
        ? 'Tổn thương nặng (xuyên bao ra phúc mạc / 25–75% thùy): Huyết động ổn định → ưu tiên nút mạch cấp cứu; huyết động không ổn định → phẫu thuật cấp cứu.'
        : 'Tổn thương nặng (có mạch máu/giả phình/chảy máu trong bao lách theo AAST 2018): Khuyến cáo nút mạch lách (angioembolization) dù huyết động ổn định; phẫu thuật nếu huyết động bất ổn.'
    };
    return {
      tier: 'severe',
      mgmt: 'Tổn thương rất nặng / nguy kịch: Nguy cơ mất máu tối cấp cao — hội chẩn ngoại khoa & điện quang can thiệp khẩn cấp theo tình trạng huyết động (Damage Control Surgery nếu bất ổn).'
    };
  }

  function renderOrganSchematicSVG(organ, grade) {
    const color = grade === 0 ? '#38bdf8' : grade <= 2 ? '#22c55e' : grade === 3 ? '#f59e0b' : grade === 4 ? '#f97316' : '#ef4444';
    const hasVasc = grade >= (organ === 'liver' ? 3 : 4);
    const hasFree = grade >= (organ === 'liver' ? 4 : 5);
    const shape = organ === 'liver'
      ? 'M 40,65 C 45,35 100,25 185,40 C 235,50 250,70 220,95 C 185,115 150,115 110,130 C 70,145 35,125 40,65 Z'
      : 'M 105,40 C 165,25 220,55 215,100 C 210,135 155,155 105,135 C 65,120 60,55 105,40 Z';
    const title = organ === 'liver' ? 'Sơ đồ minh họa CT Gan (AAST 2018)' : 'Sơ đồ minh họa CT Lách (AAST 2018)';

    return `
      <div class="mini-svg-card">
        <svg viewBox="0 0 280 175" xmlns="http://www.w3.org/2000/svg" aria-label="${title}">
          <path d="${shape}" fill="rgba(56,189,248,0.12)" stroke="${color}" stroke-width="2.6"/>
          ${grade >= 1 ? `<path d="${organ === 'liver' ? 'M 80,42 Q 115,36 140,48' : 'M 100,45 Q 130,37 160,48'}" fill="none" stroke="#facc15" stroke-width="${grade >= 3 ? '5' : '3'}" stroke-linecap="round"/>` : ''}
          ${grade >= 1 ? `<line x1="${organ === 'liver' ? 145 : 145}" y1="${organ === 'liver' ? 38 : 42}" x2="${organ === 'liver' ? 140 : 140}" y2="${grade === 1 ? 58 : grade === 2 ? 78 : grade === 3 ? 98 : 122}" stroke="${color}" stroke-width="${grade >= 4 ? '5' : '3'}" stroke-linecap="round"/>` : ''}
          ${hasVasc ? `<circle cx="${organ === 'liver' ? 125 : 132}" cy="${organ === 'liver' ? 88 : 96}" r="11" fill="rgba(239,68,68,0.45)" stroke="#ef4444" stroke-width="2"/><text x="${organ === 'liver' ? 125 : 132}" y="${organ === 'liver' ? 91 : 99}" font-size="8" font-weight="800" fill="#fff" text-anchor="middle">MB</text>` : ''}
          ${hasFree ? `<path d="M 155,120 Q 178,136 196,154" fill="none" stroke="#ef4444" stroke-width="3.5" stroke-dasharray="4 2"/><circle cx="202" cy="158" r="6" fill="#ef4444"/>` : ''}
          <text x="140" y="168" font-size="10.5" font-weight="700" fill="#cbd5e1" text-anchor="middle">${title}: ${ROMAN[grade]}</text>
        </svg>
        <div class="mini-svg-caption">
          Vàng: tụ máu dưới bao • Đường cắt: rách nhu mô • <strong>MB</strong>: giả phình / chảy máu đang diễn tiến${hasFree ? ' • Thoát ra phúc mạc' : ''}
        </div>
      </div>
    `;
  }

  function mountAastTool(container, ctx) {
    const ui = global.MedUI;
    const state = {
      activeOrgan: 'liver', // 'liver' | 'spleen'
      liver: new Set(),
      spleen: new Set(),
      liverMulti: false,
      spleenMulti: false
    };

    function buildReport(lvRes, spRes) {
      const lines = ['PHÂN ĐỘ CHẤN THƯƠNG TẠNG ĐẶC THEO AAST (CẬP NHẬT 2018)'];
      if (lvRes.grade === 0 && spRes.grade === 0) {
        lines.push('- Chưa chọn dấu hiệu tổn thương gan hoặc lách.');
        return lines.join('\n');
      }
      if (lvRes.grade > 0) {
        lines.push(`- GAN: AAST ${ROMAN[lvRes.grade]}${lvRes.upgraded ? ' (đã tăng +1 độ do đa tổn thương ≤ độ III)' : ''}`);
        lvRes.picked.forEach((p) => lines.push(`  + [Độ ${p.grade}] ${p.label}`));
      }
      if (spRes.grade > 0) {
        lines.push(`- LÁCH: AAST ${ROMAN[spRes.grade]}${spRes.upgraded ? ' (đã tăng +1 độ do đa tổn thương ≤ độ III)' : ''}`);
        spRes.picked.forEach((p) => lines.push(`  + [Độ ${p.grade}] ${p.label}`));
      }
      return lines.join('\n');
    }

    function render() {
      const lvRes = computeGrade(LIVER_FINDINGS, state.liver, state.liverMulti);
      const spRes = computeGrade(SPLEEN_FINDINGS, state.spleen, state.spleenMulti);
      const curOrgan = state.activeOrgan;
      const curList = curOrgan === 'liver' ? LIVER_FINDINGS : SPLEEN_FINDINGS;
      const curSet = state[curOrgan];
      const curMulti = curOrgan === 'liver' ? state.liverMulti : state.spleenMulti;
      const curRes = curOrgan === 'liver' ? lvRes : spRes;
      const curMeta = getGradeMeta(curOrgan, curRes.grade);
      const report = buildReport(lvRes, spRes);

      ctx.setLivePill(
        `<span style="color:${ui.tierColorVar(getGradeMeta('liver', lvRes.grade).tier)};">Gan: ${lvRes.grade ? ROMAN[lvRes.grade] : '—'}</span>` +
        `<span style="color:var(--text-muted);font-weight:500;">•</span>` +
        `<span style="color:${ui.tierColorVar(getGradeMeta('spleen', spRes.grade).tier)};">Lách: ${spRes.grade ? ROMAN[spRes.grade] : '—'}</span>`
      );

      // Group findings
      const groups = new Map();
      curList.forEach((f) => {
        if (!groups.has(f.group)) groups.set(f.group, []);
        groups.get(f.group).push(f);
      });

      const sectionsHTML = Array.from(groups.entries())
        .map(
          ([gTitle, items]) => `
          <div class="form-section">
            <div class="form-section-title">${ui.esc(gTitle)}</div>
            <div class="check-list">
              ${items
                .map((f) => {
                  const sel = curSet.has(f.id);
                  return `
                    <button type="button" class="check-item ${f.danger ? 'is-danger' : ''} ${sel ? 'is-selected' : ''}" data-fid="${f.id}">
                      <span class="check-item-left">
                        <span class="check-box">${sel ? '✓' : ''}</span>
                        <span class="check-text-title">${ui.esc(f.label)}</span>
                      </span>
                      <span class="pt-badge">${ROMAN[f.grade]}</span>
                    </button>`;
                })
                .join('')}
            </div>
          </div>`
        )
        .join('');

      container.innerHTML = `
        <div class="tool-subtabs" role="tablist">
          <button type="button" class="subtab-btn ${curOrgan === 'liver' ? 'active' : ''}" data-organ="liver">Chấn thương Gan ${lvRes.grade ? `(${ROMAN[lvRes.grade]})` : ''}</button>
          <button type="button" class="subtab-btn ${curOrgan === 'spleen' ? 'active' : ''}" data-organ="spleen">Chấn thương Lách ${spRes.grade ? `(${ROMAN[spRes.grade]})` : ''}</button>
        </div>

        <div class="tool-grid">
          <div class="tool-main-col">
            <section class="card">
              <div class="card-header">
                <h2 class="card-title">${curOrgan === 'liver' ? 'Phân độ chấn thương GAN (AAST 2018)' : 'Phân độ chấn thương LÁCH (AAST 2018)'}</h2>
                <button type="button" id="aastResetBtn" class="btn btn-danger-soft btn-sm">Xóa ${curOrgan === 'liver' ? 'Gan' : 'Lách'}</button>
              </div>
              ${sectionsHTML}
              <div class="form-section">
                <div class="check-list">
                  <button type="button" class="check-item ${curMulti ? 'is-selected' : ''}" id="aastMultiBtn">
                    <span class="check-item-left">
                      <span class="check-box">${curMulti ? '✓' : ''}</span>
                      <span>
                        <div class="check-text-title">Quy tắc đa tổn thương độ thấp</div>
                        <div class="check-text-sub">Có nhiều tổn thương (như ≥2 tụ máu/đường rách nhỏ) → tăng thêm 1 độ, tối đa lên Độ III</div>
                      </span>
                    </span>
                    <span class="pt-badge">+1 (≤ III)</span>
                  </button>
                </div>
              </div>
            </section>
          </div>

          <aside class="summary-column">
            ${ui.renderResultHero({
              title: curOrgan === 'liver' ? 'Phân độ Gan (AAST 2018)' : 'Phân độ Lách (AAST 2018)',
              bigText: ROMAN[curRes.grade],
              subText: curMeta.mgmt,
              tier: curMeta.tier,
              pillText: curRes.upgraded ? 'Đã nâng +1 độ' : (curRes.picked.length ? `${curRes.picked.length} tiêu chí` : 'Chưa chọn'),
              metrics: [
                { label: 'Gan (AAST)', value: lvRes.grade ? ROMAN[lvRes.grade] : 'Chưa chấm', color: ui.tierColorVar(getGradeMeta('liver', lvRes.grade).tier) },
                { label: 'Lách (AAST)', value: spRes.grade ? ROMAN[spRes.grade] : 'Chưa chấm', color: ui.tierColorVar(getGradeMeta('spleen', spRes.grade).tier) }
              ]
            })}

            ${renderOrganSchematicSVG(curOrgan, curRes.grade)}

            <section class="card">
              <div class="card-body" style="padding:12px;">
                <div class="clinical-alert" style="margin-top:0;">
                  <strong>Phân biệt CT hai thì (Động mạch / Tĩnh mạch cửa–muộn):</strong><br/>
                  • <strong>Giả phình / rò ĐTM:</strong> Ổ ngấm thuốc rõ thì động mạch, <em>giảm đậm độ/bằng mạch máu</em> ở thì muộn (giữ nguyên kích thước).<br/>
                  • <strong>Chảy máu đang diễn tiến (Active bleeding):</strong> Đám thoát thuốc tăng kích thước và <em>đậm độ lan rộng</em> trên thì tĩnh mạch / thì muộn.
                </div>
              </div>
            </section>

            ${ui.renderReportCard({ idPrefix: 'aast', text: report })}
          </aside>
        </div>

        <section class="card reference-section">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-tab="diff" role="tab">Điểm khác biệt cốt lõi 2018 (Gan vs Lách)</button>
            <button type="button" class="tab-btn" data-tab="refs" role="tab">Tài liệu tham khảo</button>
          </div>
          <div class="tab-panel active" data-panel="diff">
            <div class="guide-grid">
              <div class="guide-card">
                <h4>Tổn thương mạch máu trong GAN</h4>
                <ul>
                  <li>Chảy máu đang diễn tiến / giả phình <strong>khu trú trong nhu mô gan</strong> → <strong>Độ III</strong>.</li>
                  <li>Chảy máu đang diễn tiến <strong>xuyên bao gan ra phúc mạc</strong> → <strong>Độ IV</strong>.</li>
                  <li>Tổn thương IVC sau gan / tĩnh mạch gan trung tâm → <strong>Độ V</strong>.</li>
                </ul>
              </div>
              <div class="guide-card">
                <h4>Tổn thương mạch máu trong LÁCH</h4>
                <ul>
                  <li>Mọi tổn thương mạch máu (giả phình, rò ĐTM) hoặc chảy máu <strong>trong bao lách</strong> → nâng tối thiểu <strong>Độ IV</strong>.</li>
                  <li>Chảy máu đang diễn tiến <strong>vượt ra ngoài bao lách vào phúc mạc</strong> → <strong>Độ V</strong>.</li>
                  <li>Lưu ý ngưỡng tụ máu nhu mô khác nhau: Gan <code>10 cm</code>, Lách <code>5 cm</code>.</li>
                </ul>
              </div>
            </div>
          </div>
          <div class="tab-panel" data-panel="refs">
            <ol class="ref-list">
              <li>Kozar RA, Crandall M, Shanmuganathan K, et al. Organ injury scaling 2018 update: Spleen, liver, and kidney. <em>J Trauma Acute Care Surg</em>. 2018;85(6):1119–1122.</li>
              <li>Radiopaedia.org — AAST liver injury scale (2018 revision) &amp; AAST spleen injury scale (2018 revision).</li>
            </ol>
          </div>
        </section>
      `;

      container.querySelectorAll('[data-organ]').forEach((b) => {
        b.addEventListener('click', () => {
          state.activeOrgan = b.getAttribute('data-organ');
          render();
        });
      });
      container.querySelectorAll('[data-fid]').forEach((b) => {
        b.addEventListener('click', () => {
          const id = b.getAttribute('data-fid');
          if (state[curOrgan].has(id)) state[curOrgan].delete(id);
          else state[curOrgan].add(id);
          render();
        });
      });
      container.querySelector('#aastMultiBtn').addEventListener('click', () => {
        if (curOrgan === 'liver') state.liverMulti = !state.liverMulti;
        else state.spleenMulti = !state.spleenMulti;
        render();
      });
      container.querySelector('#aastResetBtn').addEventListener('click', () => {
        state[curOrgan].clear();
        if (curOrgan === 'liver') state.liverMulti = false;
        else state.spleenMulti = false;
        render();
        ctx.showToast(`Đã xóa chọn tổn thương ${curOrgan === 'liver' ? 'Gan' : 'Lách'}`);
      });

      ui.bindReportCard(container, 'aast', ctx, 'Đã sao chép kết quả phân độ AAST');
      ui.bindTabs(container);
    }

    render();
  }

  global.MedTools.register({
    id: 'aast-liver-spleen',
    name: 'Phân độ AAST 2018 (Chấn thương Gan & Lách)',
    shortName: 'AAST Gan / Lách (2018)',
    category: 'Chấn thương • Cấp cứu',
    description: 'Độ I–V, tổn thương mạch máu & thoát mạch chủ động',
    keywords: ['aast', 'chan thuong gan', 'chan thuong lach', 'liver', 'spleen', '2018', 'thoat mach'],
    status: 'ready',
    mount: mountAastTool
  });
})(window);
