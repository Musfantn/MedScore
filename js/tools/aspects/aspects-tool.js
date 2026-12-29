/**
 * Công cụ chấm điểm ASPECTS (Alberta Stroke Program Early CT Score)
 * Hỗ trợ chọn đồng thời CẢ 2 BÁN CẦU trên 1 sơ đồ chung, tự tách kết quả và chấm điểm độc lập.
 * Thiết kế tối ưu tốc độ cho thực hành đọc phim CT/MRI đột quỵ cấp tại bàn đọc PACS.
 */
(function (global) {
  'use strict';

  const { REGIONS, REGION_MAP, getClinicalTier, REFERENCES } = global.AspectsData;
  const { renderGanglionicSVG, renderSupraganglionicSVG, renderMultiSliceGuideHTML } = global.AspectsSVG;

  const HEMI_LABEL = {
    right: { short: 'P', full: 'Bán cầu Phải (P)', lower: 'bán cầu phải' },
    left: { short: 'T', full: 'Bán cầu Trái (T)', lower: 'bán cầu trái' }
  };

  const DONUT_RADIUS = 21;
  const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS; // ~131.95

  function mountAspectsTool(container, ctx) {
    const state = {
      modality: 'ncct',      // 'ncct' | 'dwi'
      visualMode: 'map',     // 'map' | 'atlas' | 'ct'
      reportStyle: 'short',  // 'short' | 'detailed'
      hotkeyHemi: 'right',   // 'right' | 'left' (cho phím tắt nhanh C, L, K, I, 1–6)
      selected: {
        right: new Set(),
        left: new Set()
      },
      hovered: null,         // { hemi: 'right' | 'left', id: string } | null
      activeTab: 'guide'
    };

    const escapeHtml = global.MedTools.escapeHtml;

    container.innerHTML = `
      <!-- Thanh điều khiển nhanh -->
      <section class="card aspects-toolbar" aria-label="Tùy chọn chấm điểm ASPECTS">
        <div class="toolbar-group">
          <span class="toolbar-label">Phương thức:</span>
          <div class="segmented" role="group" aria-label="Chọn phương thức hình ảnh">
            <button type="button" data-mod="ncct" class="active">CT không tiêm</button>
            <button type="button" data-mod="dwi">MRI (DWI)</button>
          </div>
        </div>

        <div class="toolbar-group">
          <span class="toolbar-label">Sơ đồ:</span>
          <div class="segmented" role="group" aria-label="Chế độ hiển thị sơ đồ">
            <button type="button" data-vmode="map" class="active">Vùng chuẩn</button>
            <button type="button" data-vmode="atlas">Bản đồ màu</button>
            <button type="button" data-vmode="ct">Viền CT</button>
          </div>
        </div>

        <div class="toolbar-group">
          <button type="button" id="aspectsResetBtn" class="btn btn-danger-soft btn-sm" title="Đặt lại cả 2 bán cầu về 10/10 (Phím R)">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2">
              <path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>
            </svg>
            <span>Làm lại</span>
            <span class="kbd">R</span>
          </button>
        </div>
      </section>

      <!-- Lưới làm việc chính: Sơ đồ chung 2 bán cầu + Danh sách P/T (Trái) | Điểm tách riêng + Nhận định + Mẫu trả lời (Phải) -->
      <div class="aspects-grid">
        <div class="diagrams-column">
          <section class="card">
            <div class="card-header">
              <h2 class="card-title">
                <span>Sơ đồ minh họa chuẩn 10 vùng ASPECTS (chọn trực tiếp cả 2 bán cầu)</span>
              </h2>
              <span style="font-size:12px;color:var(--text-secondary);">Nhấp trực tiếp cả 2 bán cầu: <strong style="color:var(--accent);">P</strong> (trái ảnh) • <strong style="color:var(--accent);">T</strong> (phải ảnh)</span>
            </div>
            <div class="card-body">
              <div class="diagrams-pair">
                <div class="slice-box">
                  <div class="slice-box-header">
                    <span class="slice-title">Lát cắt 1: Tầng nhân xám trung ương</span>
                    <span class="slice-sub">Ganglionic • 7 vùng mỗi bán cầu (C, L, IC, I, M1–M3)</span>
                  </div>
                  <div id="ganglionicStage" class="svg-stage"></div>
                </div>

                <div class="slice-box">
                  <div class="slice-box-header">
                    <span class="slice-title">Lát cắt 2: Tầng trên nhân xám</span>
                    <span class="slice-sub">Supraganglionic • 3 vùng mỗi bán cầu (M4–M6)</span>
                  </div>
                  <div id="supraganglionicStage" class="svg-stage"></div>
                </div>
              </div>

              <!-- Thanh gợi ý giải phẫu cố định chiều cao để không bị nhảy giao diện -->
              <div id="anatomyCueBar" class="anatomy-cue-bar" aria-live="polite"></div>

              <div class="diagram-legend">
                <div class="legend-items">
                  <span class="legend-chip"><span class="swatch swatch-cortical"></span>Vỏ não &amp; Vỏ đảo (7)</span>
                  <span class="legend-chip"><span class="swatch swatch-subcortical"></span>Nhân xám &amp; Bao trong (3)</span>
                  <span class="legend-chip"><span class="swatch swatch-lesion"></span>Vùng có thiếu máu sớm (-1 điểm)</span>
                </div>
                <span style="font-size:11.5px;color:var(--text-muted);">Quy ước CĐHA: P (Phải) bên trái ảnh • T (Trái) bên phải ảnh</span>
              </div>
            </div>
          </section>

          <!-- Danh sách 10 vùng đồng bộ 2 chiều với cả 2 bán cầu P & T -->
          <section class="card checklist-section">
            <div class="card-header">
              <h2 class="card-title">Chọn nhanh theo 10 vùng giải phẫu MCA (P / T độc lập)</h2>
              <span style="font-size:12px;color:var(--text-muted);">Nhấn nút P hoặc T trên từng dòng, hoặc nhấp trực tiếp lên sơ đồ</span>
            </div>
            <div class="card-body">
              <div class="checklist-groups">
                <div>
                  <h3 class="checklist-group-title">
                    <span>Tầng nhân xám trung ương (7 vùng)</span>
                    <span id="ganglionicCount" style="color:var(--accent);">P: 0/7 • T: 0/7</span>
                  </h3>
                  <div id="ganglionicList" class="region-list"></div>
                </div>

                <div>
                  <h3 class="checklist-group-title">
                    <span>Tầng trên nhân xám (3 vùng)</span>
                    <span id="supraCount" style="color:var(--accent);">P: 0/3 • T: 0/3</span>
                  </h3>
                  <div id="supraList" class="region-list"></div>

                  <div class="guide-card" style="margin-top:14px;">
                    <h4>Mẹo đọc nhanh tại trạm PACS</h4>
                    <ul>
                      <li>Chuyển sang <strong>Cửa sổ đột quỵ (Stroke Window)</strong>: <code>W: 30–40 HU / L: 30–35 HU</code> để tăng tương phản chất xám – chất trắng.</li>
                      <li>So sánh đối xứng từng cặp vùng với bán cầu đối diện (trên ít nhất <strong>2 lát cắt liên tiếp</strong>).</li>
                      <li>Phím tắt: <span class="kbd">C</span> <span class="kbd">L</span> <span class="kbd">K</span>(IC) <span class="kbd">I</span> <span class="kbd">1</span>–<span class="kbd">6</span>(M1–M6), <span class="kbd">S</span> đổi bên, <span class="kbd">R</span> làm lại.</li>
                    </ul>
                    <div class="hotkey-hemi-row">
                      <span>Phím tắt cho:</span>
                      <div class="segmented" role="group" aria-label="Chọn bán cầu nhận phím tắt">
                        <button type="button" data-hk-hemi="right" class="active">Phải (P)</button>
                        <button type="button" data-hk-hemi="left">Trái (T)</button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        <!-- Cột phải: 2 thẻ điểm tách riêng Phải/Trái, Nhận định & Mẫu trả kết quả -->
        <aside class="summary-column" aria-label="Kết quả chấm điểm tách riêng hai bán cầu">
          <section id="dualScoreContainer" class="dual-score-grid"></section>

          <section class="card">
            <div class="card-header">
              <h2 class="card-title">Nhận định &amp; Định hướng lâm sàng</h2>
            </div>
            <div class="card-body" id="clinicalInterpretation"></div>
          </section>

          <section class="card">
            <div class="card-header">
              <h2 class="card-title">Mẫu trả kết quả CĐHA (PACS / RIS)</h2>
              <div class="segmented" role="group" aria-label="Định dạng báo cáo">
                <button type="button" data-rstyle="short" class="active">Ngắn gọn</button>
                <button type="button" data-rstyle="detailed">Đầy đủ</button>
              </div>
            </div>
            <div class="card-body">
              <textarea id="reportOutput" class="report-textarea" readonly aria-label="Nội dung báo cáo ASPECTS"></textarea>
              <div class="report-actions">
                <button type="button" id="copyReportBtn" class="btn btn-primary" style="flex:1;">
                  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                  </svg>
                  <span>Sao chép kết quả</span>
                </button>
                <button type="button" id="printReportBtn" class="btn btn-secondary">In / PDF</button>
              </div>
            </div>
          </section>
        </aside>
      </div>

      <!-- Phần tài liệu tham khảo & hướng dẫn thực hành dạng Tab -->
      <section class="card reference-section" aria-label="Hướng dẫn đọc phim và tài liệu tham khảo">
        <div class="tabs-bar" role="tablist">
          <button type="button" class="tab-btn active" data-tab="guide" role="tab">Hướng dẫn &amp; Cửa sổ CT</button>
          <button type="button" class="tab-btn" data-tab="multislice" role="tab">Atlas đa lát cắt</button>
          <button type="button" class="tab-btn" data-tab="pitfalls" role="tab">Quy tắc &amp; Bẫy đọc phim</button>
          <button type="button" class="tab-btn" data-tab="table" role="tab">Bảng phân độ lâm sàng</button>
          <button type="button" class="tab-btn" data-tab="refs" role="tab">Tài liệu tham khảo</button>
        </div>

        <div class="tab-panel active" data-panel="guide">
          <div class="guide-grid">
            <div class="guide-card">
              <h4>1. Cài đặt cửa sổ CT tối ưu (Stroke Window)</h4>
              <ul>
                <li><strong>Cửa sổ não chuẩn:</strong> <code>W: 80 HU / L: 40 HU</code> — dễ bỏ sót giảm đậm độ kín đáo ở giai đoạn tối cấp (&lt; 3–6 giờ).</li>
                <li><strong>Cửa sổ đột quỵ khuyến cáo:</strong> <code>W: 30–40 HU / L: 30–35 HU</code> (hoặc rất hẹp <code>W: 8–20 HU / L: 32 HU</code> theo Calgary Stroke Program) giúp tăng rõ độ nhạy phát hiện mất ranh giới chất xám – chất trắng.</li>
                <li>Nên xem lát cắt mỏng tái tạo 3–5 mm song song đường ổ mắt – lỗ tai (OML).</li>
              </ul>
            </div>

            <div class="guide-card">
              <h4>2. Bốn dấu hiệu thiếu máu sớm kinh điển</h4>
              <ol>
                <li><strong>Giảm đậm độ nhu mô não</strong> (Parenchymal hypoattenuation) so với vùng đối xứng bán cầu lành.</li>
                <li><strong>Mất ranh giới chất xám – chất trắng</strong> (Loss of gray-white matter differentiation) ở vỏ não M1–M6.</li>
                <li><strong>Mất dải vỏ đảo (Insular ribbon sign)</strong> và <strong>mờ bờ nhân bèo</strong> — hai dấu hiệu rất sớm và nhạy.</li>
                <li><strong>Xóa rãnh cuộn não khu trú</strong> (Focal sulcal effacement) do phù tế bào vỏ não sớm.</li>
              </ol>
            </div>

            <div class="guide-card">
              <h4>3. Quy trình 4 bước đọc nhanh thực tế</h4>
              <ol>
                <li>Loại trừ <strong>xuất huyết nội sọ</strong> và tổn thương giả đột quỵ (u, ổ nhũn não cũ).</li>
                <li>Chấm độc lập từng bán cầu (nhấp trực tiếp bên <strong>P</strong> hoặc bên <strong>T</strong> ngay trên sơ đồ chung khi nghi ngờ tổn thương một hoặc cả hai bên).</li>
                <li>Rà soát tuần tự <strong>7 vùng tầng nhân xám</strong> (C → L → IC → I → M1 → M2 → M3), sau đó lên <strong>3 vùng tầng trên nhân xám</strong> (M4 → M5 → M6).</li>
                <li>Bắt đầu từ <strong>10 điểm/bán cầu</strong>, trừ 1 điểm cho mỗi vùng có tổn thương thiếu máu sớm và ghi rõ danh sách vùng bị trừ.</li>
              </ol>
            </div>
          </div>
        </div>

        <div class="tab-panel" data-panel="multislice">
          <div class="mnemonic-banner">
            <strong>Mẹo ghi nhớ nhanh 10 vùng ASPECTS:</strong> <code>10 − (C + L + IC + I + M1..M6)</code> — gồm <strong>3 cấu trúc dưới vỏ</strong> (Nhân đuôi, Nhân bèo, Bao trong) + <strong>1 dải vỏ đảo</strong> + <strong>6 vùng vỏ não MCA</strong> (3 dưới: M1–M3, 3 trên: M4–M6). <em>Lưu ý: Đồi thị thuộc tuần hoàn sau (PCA) nên KHÔNG tính điểm.</em>
          </div>
          ${renderMultiSliceGuideHTML()}
          <div class="guide-grid" style="margin-top:14px;">
            <div class="guide-card">
              <h4>Phân biệt nhanh cấu trúc hạch nền từ trong ra ngoài</h4>
              <ol>
                <li><strong>Sừng trán não thất bên</strong> (dịch não tủy đen) → ngay phía ngoài là <strong>Đầu nhân đuôi (C)</strong>.</li>
                <li><strong>Bao trong (IC)</strong>: dải chất trắng chữ V (cánh tay trước nằm giữa C và L; cánh tay sau nằm giữa Đồi thị và L).</li>
                <li><strong>Nhân bèo (L)</strong>: hình tam giác/chêm (cầu nhạt phía trong, bèo sẫm phía ngoài).</li>
                <li><strong>Bao ngoài → Nhân tường → Bao cực ngoài</strong> → <strong>Dải vỏ đảo (I)</strong> → <strong>Rãnh Sylvius</strong> → <strong>Vỏ não M2</strong>.</li>
              </ol>
            </div>
            <div class="guide-card">
              <h4>Lưu ý chuẩn hóa thuật ngữ khi đối chiếu tài liệu trong nước</h4>
              <ul>
                <li><strong>Không gộp Đồi thị vào vùng IC:</strong> Một số bản dịch tiếng Việt ghi nhầm Đồi thị (T) cùng nhóm bao trong; chuẩn quốc tế (Barber 2000 / Calgary) <strong>không</strong> chấm đồi thị trong ASPECTS tuần hoàn trước.</li>
                <li><strong>Phân chia M1–M6 theo 2 tầng lát cắt:</strong> M1–M3 nằm ở tầng hạch nền (trước/bên/sau MCA), M4–M6 nằm ngay phía trên tương ứng ở tầng trên nhân xám (không chia theo hồi trán dưới/giữa/trên).</li>
              </ul>
            </div>
          </div>
        </div>

        <div class="tab-panel" data-panel="pitfalls">
          <div class="guide-grid">
            <div class="guide-card">
              <h4>Nguyên tắc trừ điểm chuẩn (Barber 2000 / Pexman 2001)</h4>
              <ul>
                <li>Mỗi vùng trong 10 vùng giải phẫu chỉ trừ <strong>tối đa 1 điểm</strong>, kể cả khi vùng đó có nhiều dấu hiệu cùng lúc hoặc tổn thương toàn bộ vùng.</li>
                <li><strong>Quy tắc 2 lát cắt liên tiếp:</strong> Nên thấy dấu hiệu giảm đậm độ trên tối thiểu 2 lát cắt liên tiếp để tránh nhầm với hiệu ứng thể tích từng phần (partial volume averaging).</li>
                <li><strong>Chỉ chấm trong vùng cấp máu MCA:</strong> Tổn thương ở dải cạnh đường giữa (ACA) hoặc thùy chẩm (PCA) không bị trừ điểm ASPECTS.</li>
              </ul>
            </div>

            <div class="guide-card">
              <h4>Các dấu hiệu KHÔNG đưa vào trừ điểm ASPECTS</h4>
              <ul>
                <li><strong>Xuất huyết nội sọ</strong> (chống chỉ định tiêu sợi huyết, không chấm ASPECTS).</li>
                <li><strong>Dấu hiệu tăng đậm độ động mạch não giữa (Hyperdense MCA sign):</strong> Gợi ý huyết khối lòng mạch nhưng KHÔNG trừ điểm ASPECTS.</li>
                <li><strong>Tổn thương nhồi máu cũ / nhũn não mạn tính:</strong> Giảm đậm độ tương đương dịch não tủy, bờ rõ, có co kéo giãn não thất kế cận.</li>
                <li><strong>Đồi thị (Thalamus):</strong> Thuộc hệ tuần hoàn sau (PCA), KHÔNG nằm trong 10 vùng ASPECTS kinh điển (chỉ chấm trong pc-ASPECTS).</li>
                <li><strong>Bệnh chất trắng do bệnh mạch máu nhỏ mạn tính (Leukoaraiosis):</strong> Thường đối xứng hai bên quanh não thất.</li>
              </ul>
            </div>
          </div>
        </div>

        <div class="tab-panel" data-panel="table">
          <div style="overflow-x:auto;">
            <table class="data-table">
              <thead>
                <tr>
                  <th style="width:120px;">Nhóm điểm</th>
                  <th style="width:220px;">Mức độ tổn thương</th>
                  <th>Ý nghĩa lâm sàng &amp; Khuyến cáo tái thông hiện hành</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong style="color:var(--score-good);">8 – 10 điểm</strong></td>
                  <td>Lõi nhồi máu nhỏ / chưa rõ</td>
                  <td>Tiên lượng tốt. Đạt tiêu chuẩn hình ảnh thuận lợi cho tiêu sợi huyết đường tĩnh mạch (IVT ≤ 4,5h) và lấy huyết khối cơ học (EVT) nếu tắc mạch lớn (Mức khuyến cáo IA).</td>
                </tr>
                <tr>
                  <td><strong style="color:var(--score-mod);">6 – 7 điểm</strong></td>
                  <td>Tổn thương mức độ trung bình</td>
                  <td>Vẫn nằm trong ngưỡng chỉ định kinh điển của lấy huyết khối cơ học (ASPECTS ≥ 6 theo Bộ Y tế VN QĐ 5331/QĐ-BYT, AHA/ASA &amp; ESO). Cửa sổ 6–24h nên phối hợp tưới máu não (CTP/MRP).</td>
                </tr>
                <tr>
                  <td><strong style="color:var(--score-large);">3 – 5 điểm</strong></td>
                  <td>Lõi nhồi máu lớn (Large Core)</td>
                  <td>Nguy cơ phù não và chuyển dạng xuất huyết tăng. Theo các thử nghiệm RCT mới (<em>SELECT2, ANGEL-ASPECT, RESCUE-Japan LIMIT, TENSION</em>) và khuyến cáo cập nhật AHA/ASA &amp; ESO, vẫn có thể cân nhắc EVT ở nhóm chọn lọc (mRS trước đột quỵ 0–1, không hiệu ứng choán chỗ nặng). Cần hội chẩn đa chuyên khoa.</td>
                </tr>
                <tr>
                  <td><strong style="color:var(--score-severe);">0 – 2 điểm</strong></td>
                  <td>Tổn thương lan tỏa rất rộng</td>
                  <td>Tổn thương gần như toàn bộ vùng MCA, nguy cơ phù não ác tính và xuất huyết rất cao. Lợi ích tái thông hạn chế; ưu tiên hồi sức thần kinh và theo dõi sát áp lực nội sọ.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="tab-panel" data-panel="refs">
          <ol class="ref-list">
            ${REFERENCES.map((r) => `<li>${escapeHtml(r.citation)}</li>`).join('')}
          </ol>
          <div class="disclaimer-box">
            <strong>Lưu ý chuyên môn:</strong> Công cụ chỉ phục vụ hỗ trợ ước lượng nhanh và chuẩn hóa thuật ngữ trong thực hành đọc phim lâm sàng. Mọi quyết định điều trị tái thông (IVT/EVT) cần căn cứ đầy đủ vào lâm sàng (NIHSS, thời gian khởi phát, mRS nền), phim gốc trên trạm PACS đạt chuẩn, các chống chỉ định và phác đồ hiện hành của cơ sở y tế.
          </div>
        </div>
      </section>
    `;

    // DOM References
    const ganglionicStage = container.querySelector('#ganglionicStage');
    const supraganglionicStage = container.querySelector('#supraganglionicStage');
    const ganglionicList = container.querySelector('#ganglionicList');
    const supraList = container.querySelector('#supraList');
    const anatomyCueBar = container.querySelector('#anatomyCueBar');
    const ganglionicCount = container.querySelector('#ganglionicCount');
    const supraCount = container.querySelector('#supraCount');
    const dualScoreContainer = container.querySelector('#dualScoreContainer');
    const clinicalInterpretation = container.querySelector('#clinicalInterpretation');
    const reportOutput = container.querySelector('#reportOutput');

    function getOrderedSelected(hemi) {
      return REGIONS.filter((r) => state.selected[hemi].has(r.id));
    }

    function getTierColorVar(tierId) {
      if (tierId === 'good') return 'var(--score-good)';
      if (tierId === 'mod') return 'var(--score-mod)';
      if (tierId === 'large') return 'var(--score-large)';
      return 'var(--score-severe)';
    }

    function toggleRegion(hemi, id) {
      if (!state.selected[hemi] || !REGION_MAP[id]) return;
      const set = state.selected[hemi];
      if (set.has(id)) {
        set.delete(id);
      } else {
        set.add(id);
      }
      renderAll();
    }

    function clearHemisphere(hemi) {
      if (!state.selected[hemi]) return;
      state.selected[hemi].clear();
      renderAll();
      ctx.showToast(`Đã đặt lại ${HEMI_LABEL[hemi].full} về 10/10`);
    }

    function setHovered(hemi, id) {
      const next = hemi && id ? { hemi, id } : null;
      const cur = state.hovered;
      if ((cur === null && next === null) || (cur && next && cur.hemi === next.hemi && cur.id === next.id)) {
        return;
      }
      state.hovered = next;
      updateHoverVisuals();
      renderAnatomyCue();
    }

    function updateHoverVisuals() {
      const hov = state.hovered;
      container.querySelectorAll('.aspects-region').forEach((el) => {
        const match = hov && el.getAttribute('data-hemi') === hov.hemi && el.getAttribute('data-region-id') === hov.id;
        el.classList.toggle('is-hovered', Boolean(match));
      });
      container.querySelectorAll('.hemi-toggle-btn').forEach((el) => {
        const match = hov && el.getAttribute('data-hemi') === hov.hemi && el.getAttribute('data-region-id') === hov.id;
        el.classList.toggle('is-hovered', Boolean(match));
      });
    }

    function renderAnatomyCue() {
      const hov = state.hovered;
      const reg = hov ? REGION_MAP[hov.id] : null;
      if (!reg) {
        anatomyCueBar.innerHTML = `
          <span class="cue-code">Gợi ý</span>
          <div class="cue-text">
            <strong>Rê chuột qua từng vùng trên cả 2 bán cầu</strong> để xem mốc giải phẫu và dấu hiệu thiếu máu sớm cần tìm. Nhấp trực tiếp lên vùng tổn thương bên <strong>P</strong> hoặc <strong>T</strong> để trừ 1 điểm riêng cho bán cầu đó.
          </div>
        `;
        return;
      }
      const isMarked = state.selected[hov.hemi].has(reg.id);
      const sideShort = HEMI_LABEL[hov.hemi].short;
      const sideFull = HEMI_LABEL[hov.hemi].full;
      anatomyCueBar.innerHTML = `
        <span class="cue-code" style="${isMarked ? 'background:var(--score-severe-bg);color:var(--score-severe);' : ''}">${escapeHtml(sideShort + ' • ' + reg.code)}</span>
        <div class="cue-text">
          <strong>${escapeHtml(sideFull)} — ${escapeHtml(reg.nameVi)} (${escapeHtml(reg.nameEn)})</strong>: ${escapeHtml(reg.landmarks)}
          <br/><span style="color:var(--accent);">Dấu hiệu sớm:</span> ${escapeHtml(reg.earlySigns)}
        </div>
      `;
    }

    function bindSvgEvents(stageEl) {
      stageEl.querySelectorAll('.aspects-region').forEach((el) => {
        const hemi = el.getAttribute('data-hemi');
        const id = el.getAttribute('data-region-id');
        el.addEventListener('click', () => toggleRegion(hemi, id));
        el.addEventListener('mouseenter', () => setHovered(hemi, id));
        el.addEventListener('mouseleave', () => setHovered(null, null));
        el.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleRegion(hemi, id);
          }
        });
      });
    }

    function renderDiagrams() {
      const opts = {
        selectedRight: state.selected.right,
        selectedLeft: state.selected.left,
        hovered: state.hovered,
        visualMode: state.visualMode
      };
      ganglionicStage.innerHTML = renderGanglionicSVG(opts);
      supraganglionicStage.innerHTML = renderSupraganglionicSVG(opts);
      bindSvgEvents(ganglionicStage);
      bindSvgEvents(supraganglionicStage);
    }

    function renderRegionRow(reg) {
      const rSel = state.selected.right.has(reg.id);
      const lSel = state.selected.left.has(reg.id);
      const rHov = state.hovered && state.hovered.hemi === 'right' && state.hovered.id === reg.id;
      const lHov = state.hovered && state.hovered.hemi === 'left' && state.hovered.id === reg.id;
      const anySel = rSel || lSel;

      return `
        <div class="region-row ${anySel ? 'has-any-selected' : ''}" data-row-region="${reg.id}">
          <span class="region-btn-left">
            <span class="region-badge">${reg.code}</span>
            <span class="region-meta">
              <span class="region-name-vi">${escapeHtml(reg.nameVi)}</span>
              <span class="region-name-en">${escapeHtml(reg.nameEn)} <span class="kbd" style="margin-left:3px;">${reg.hotkey}</span></span>
            </span>
          </span>
          <span class="hemi-toggle-group" role="group" aria-label="Chọn bên cho vùng ${reg.code}">
            <button type="button" class="hemi-toggle-btn ${rSel ? 'is-selected' : ''} ${rHov ? 'is-hovered' : ''}" data-hemi="right" data-region-id="${reg.id}" aria-pressed="${rSel}" title="Bán cầu Phải (P) — ${escapeHtml(reg.nameVi)}">P</button>
            <button type="button" class="hemi-toggle-btn ${lSel ? 'is-selected' : ''} ${lHov ? 'is-hovered' : ''}" data-hemi="left" data-region-id="${reg.id}" aria-pressed="${lSel}" title="Bán cầu Trái (T) — ${escapeHtml(reg.nameVi)}">T</button>
          </span>
        </div>
      `;
    }

    function renderChecklist() {
      const gangRegions = REGIONS.filter((r) => r.level === 'ganglionic');
      const supraRegions = REGIONS.filter((r) => r.level === 'supraganglionic');

      const gangR = gangRegions.filter((r) => state.selected.right.has(r.id)).length;
      const gangL = gangRegions.filter((r) => state.selected.left.has(r.id)).length;
      const supraR = supraRegions.filter((r) => state.selected.right.has(r.id)).length;
      const supraL = supraRegions.filter((r) => state.selected.left.has(r.id)).length;

      ganglionicCount.textContent = `P: ${gangR}/7 • T: ${gangL}/7`;
      supraCount.textContent = `P: ${supraR}/3 • T: ${supraL}/3`;

      ganglionicList.innerHTML = gangRegions.map(renderRegionRow).join('');
      supraList.innerHTML = supraRegions.map(renderRegionRow).join('');

      container.querySelectorAll('.hemi-toggle-btn').forEach((btn) => {
        const hemi = btn.getAttribute('data-hemi');
        const id = btn.getAttribute('data-region-id');
        btn.addEventListener('click', () => toggleRegion(hemi, id));
        btn.addEventListener('mouseenter', () => setHovered(hemi, id));
        btn.addEventListener('mouseleave', () => setHovered(null, null));
      });
    }

    function buildScoreCardHTML(hemi, score, ordered, tier) {
      const offset = DONUT_CIRCUMFERENCE * (1 - score / 10);
      const chipsHTML = ordered.length === 0
        ? '<span class="involved-empty">Bình thường (10/10)</span>'
        : ordered
            .map(
              (r) =>
                `<button type="button" class="involved-chip" data-remove-hemi="${hemi}" data-remove-id="${r.id}" title="Bỏ chọn ${r.code} ở ${HEMI_LABEL[hemi].full}">${r.code} ✕</button>`
            )
            .join('');

      const clearBtnHTML = ordered.length > 0
        ? `<button type="button" class="hemi-clear-btn" data-clear-hemi="${hemi}" title="Đặt lại ${HEMI_LABEL[hemi].full}">Xóa ${HEMI_LABEL[hemi].short}</button>`
        : '';

      return `
        <div class="hemi-score-card tier-${tier.id}" data-score-card="${hemi}">
          <div class="hemi-score-header">
            <span class="hemi-score-title">${HEMI_LABEL[hemi].full}</span>
            ${clearBtnHTML}
          </div>

          <div class="hemi-score-main">
            <div class="score-donut" aria-hidden="true">
              <svg viewBox="0 0 54 54">
                <circle class="score-donut-track" cx="27" cy="27" r="${DONUT_RADIUS}"></circle>
                <circle class="score-donut-arc" cx="27" cy="27" r="${DONUT_RADIUS}" stroke-dasharray="${DONUT_CIRCUMFERENCE.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}"></circle>
              </svg>
              <span class="score-donut-text">${score}</span>
            </div>
            <div>
              <div class="score-number-wrap">
                <span class="score-number" data-score-num="${hemi}">${score}</span>
                <span class="score-denom">/ 10</span>
              </div>
              <div style="font-size:11.5px;color:var(--text-secondary);">${ordered.length}/10 vùng tổn thương</div>
            </div>
          </div>

          <div class="score-bar-track" role="progressbar" aria-label="Điểm ASPECTS ${HEMI_LABEL[hemi].full}" aria-valuemin="0" aria-valuemax="10" aria-valuenow="${score}">
            <div class="score-bar-fill" style="width:${score * 10}%;"></div>
          </div>

          <div class="hemi-score-meta">
            <span class="tier-pill">${tier.range}</span>
          </div>

          <div class="involved-chips">${chipsHTML}</div>
        </div>
      `;
    }

    function buildHemiRegionAlerts(hemi, ordered) {
      const set = state.selected[hemi];
      const alerts = [];
      if (set.has('IC')) {
        alerts.push(`<strong>Lưu ý vùng IC (${HEMI_LABEL[hemi].short}):</strong> Tổn thương cánh tay sau bao trong ảnh hưởng trực tiếp bó tháp, thường liên quan tiên lượng vận động nặng hơn so với cùng mức điểm ở vỏ não đơn thuần.`);
      }
      if (set.has('I') && ordered.length <= 2) {
        alerts.push(`<strong>Lưu ý vùng I (${HEMI_LABEL[hemi].short}):</strong> Mất dải vỏ đảo là một trong những dấu hiệu sớm và nhạy nhất của tắc đoạn gần động mạch não giữa (MCA).`);
      }
      return alerts;
    }

    function buildHemiInterpBlock(hemi, score, ordered, tier) {
      const alerts = buildHemiRegionAlerts(hemi, ordered);
      return `
        <div class="interp-hemi-block tier-${tier.id}">
          <div class="interp-hemi-header">
            <span class="interp-title" style="margin:0;">${HEMI_LABEL[hemi].full}: ${score}/10 điểm</span>
            <span class="tier-pill" style="font-size:11px;padding:2px 8px;">${escapeHtml(tier.label)}</span>
          </div>
          <p class="interp-body">${escapeHtml(tier.summary)}</p>
          <ul class="interp-bullets">
            ${tier.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}
          </ul>
          ${alerts.map((a) => `<div class="clinical-alert">${a}</div>`).join('')}
        </div>
      `;
    }

    function generateReportText(rightData, leftData) {
      const modShort = state.modality === 'ncct' ? 'CT sọ não không tiêm thuốc cản quang' : 'MRI sọ não xung khuếch tán (DWI)';
      const scoreLabel = state.modality === 'ncct' ? 'ASPECTS' : 'DWI-ASPECTS';

      const rCodes = rightData.ordered.map((r) => r.code).join(', ');
      const lCodes = leftData.ordered.map((r) => r.code).join(', ');

      if (state.reportStyle === 'short') {
        if (rightData.ordered.length === 0 && leftData.ordered.length === 0) {
          return `${scoreLabel} (${modShort}): Bán cầu phải 10/10 • Bán cầu trái 10/10 — Không ghi nhận dấu hiệu thiếu máu sớm rõ trong vùng chi phối động mạch não giữa (MCA) hai bên.`;
        }
        const rLine = rightData.ordered.length === 0
          ? '- Bán cầu phải (P): 10/10 điểm (không ghi nhận tổn thương sớm vùng MCA).'
          : `- Bán cầu phải (P): ${rightData.score}/10 điểm (tổn thương ${rightData.ordered.length}/10 vùng: ${rCodes}).`;
        const lLine = leftData.ordered.length === 0
          ? '- Bán cầu trái (T): 10/10 điểm (không ghi nhận tổn thương sớm vùng MCA).'
          : `- Bán cầu trái (T): ${leftData.score}/10 điểm (tổn thương ${leftData.ordered.length}/10 vùng: ${lCodes}).`;
        return `${scoreLabel} (${modShort}):\n${rLine}\n${lLine}`;
      }

      // Báo cáo đầy đủ tách riêng 2 bán cầu
      const formatDetailedHemi = (num, hemi, data) => {
        const gang = data.ordered.filter((r) => r.level === 'ganglionic').map((r) => `${r.code} (${r.nameVi})`);
        const supra = data.ordered.filter((r) => r.level === 'supraganglionic').map((r) => `${r.code} (${r.nameVi})`);
        const codes = data.ordered.map((r) => r.code).join(', ');
        const lines = [
          `${num}. ${HEMI_LABEL[hemi].full.toUpperCase()}: ${data.score}/10 điểm (trừ ${data.ordered.length}/10 vùng)`
        ];
        if (data.ordered.length === 0) {
          lines.push('   - Không ghi nhận vùng giảm đậm độ / hạn chế khuếch tán sớm trong 10 vùng ASPECTS.');
        } else {
          lines.push(`   - Danh sách vùng tổn thương: ${codes}`);
          lines.push(`   - Tầng nhân xám trung ương: ${gang.length ? gang.join('; ') : 'Không'}`);
          lines.push(`   - Tầng trên nhân xám: ${supra.length ? supra.join('; ') : 'Không'}`);
        }
        lines.push(`   - Phân nhóm: ${data.tier.range} (${data.tier.label}).`);
        return lines.join('\n');
      };

      const bilateralTag = rightData.ordered.length > 0 && leftData.ordered.length > 0
        ? '\n- Lưu ý: Tổn thương thiếu máu sớm GHI NHẬN CẢ 2 BÁN CẦU — cần đánh giá nguyên nhân trung ương (tim/động mạch chủ/huyết động) và hội chẩn đa chuyên khoa.'
        : '';

      return [
        `ĐÁNH GIÁ THANG ĐIỂM ${scoreLabel} HAI BÁN CẦU — NHỒI MÁU NÃO CẤP (VÙNG MCA)`,
        `- Phương thức: ${modShort}`,
        formatDetailedHemi(1, 'right', rightData),
        formatDetailedHemi(2, 'left', leftData) + bilateralTag
      ].join('\n');
    }

    function renderSummary() {
      const rOrdered = getOrderedSelected('right');
      const lOrdered = getOrderedSelected('left');
      const rScore = 10 - rOrdered.length;
      const lScore = 10 - lOrdered.length;
      const rTier = getClinicalTier(rScore);
      const lTier = getClinicalTier(lScore);

      const rightData = { score: rScore, ordered: rOrdered, tier: rTier };
      const leftData = { score: lScore, ordered: lOrdered, tier: lTier };

      // 2 thẻ điểm độc lập (P bên trái, T bên phải đúng quy ước CĐHA)
      dualScoreContainer.innerHTML =
        buildScoreCardHTML('right', rScore, rOrdered, rTier) +
        buildScoreCardHTML('left', lScore, lOrdered, lTier);

      dualScoreContainer.querySelectorAll('[data-remove-hemi]').forEach((btn) => {
        btn.addEventListener('click', () => {
          toggleRegion(btn.getAttribute('data-remove-hemi'), btn.getAttribute('data-remove-id'));
        });
      });
      dualScoreContainer.querySelectorAll('[data-clear-hemi]').forEach((btn) => {
        btn.addEventListener('click', () => {
          clearHemisphere(btn.getAttribute('data-clear-hemi'));
        });
      });

      // Topbar live pill: hiển thị đồng thời điểm 2 bán cầu
      ctx.setLivePill(
        `<span style="color:${getTierColorVar(rTier.id)};">P: ${rScore}/10</span>` +
        `<span style="color:var(--text-muted);font-weight:500;">•</span>` +
        `<span style="color:${getTierColorVar(lTier.id)};">T: ${lScore}/10</span>`
      );

      // Nhận định lâm sàng tự tách theo tình trạng 1 bên / 2 bên
      const rAffected = rOrdered.length > 0;
      const lAffected = lOrdered.length > 0;
      const modAlert = state.modality === 'dwi'
        ? '<div class="clinical-alert"><strong>Lưu ý DWI-ASPECTS:</strong> MRI khuếch tán nhạy hơn CT không tiêm trong phát hiện phù độc tế bào sớm nên điểm DWI-ASPECTS thường có xu hướng thấp hơn NCCT-ASPECTS khoảng 1 điểm.</div>'
        : '';

      if (!rAffected && !lAffected) {
        clinicalInterpretation.innerHTML = `
          <h3 class="interp-title">Cả hai bán cầu bình thường (P: 10/10 • T: 10/10)</h3>
          <p class="interp-body">${escapeHtml(rTier.summary)}</p>
          <ul class="interp-bullets">
            ${rTier.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}
          </ul>
          ${modAlert}
        `;
      } else if (rAffected && lAffected) {
        clinicalInterpretation.innerHTML = `
          <div class="bilateral-alert">
            <strong>Cảnh báo tổn thương CẢ 2 BÁN CẦU (P: ${rScore}/10 • T: ${lScore}/10):</strong> Nhồi máu não đồng thời hai bên gợi ý nguyên nhân trung ương (thuyên tắc nguồn gốc tim, bệnh lý cung động mạch chủ, rối loạn đông máu) hoặc giảm tưới máu hệ thống. Nguy cơ phù não và chuyển dạng xuất huyết cao hơn — khuyến nghị hội chẩn đa chuyên khoa khẩn.
          </div>
          ${buildHemiInterpBlock('right', rScore, rOrdered, rTier)}
          ${buildHemiInterpBlock('left', lScore, lOrdered, lTier)}
          ${modAlert}
        `;
      } else {
        const affectedHemi = rAffected ? 'right' : 'left';
        const unaffectedHemi = rAffected ? 'left' : 'right';
        const affData = rAffected ? rightData : leftData;
        clinicalInterpretation.innerHTML = `
          ${buildHemiInterpBlock(affectedHemi, affData.score, affData.ordered, affData.tier)}
          <div class="interp-hemi-normal">
            <strong>${HEMI_LABEL[unaffectedHemi].full}: 10/10 điểm</strong> — Chưa ghi nhận dấu hiệu thiếu máu sớm vùng chi phối MCA (dùng làm bán cầu lành đối chiếu).
          </div>
          ${modAlert}
        `;
      }

      reportOutput.value = generateReportText(rightData, leftData);
    }

    function syncHotkeyHemiUI() {
      container.querySelectorAll('[data-hk-hemi]').forEach((b) => {
        b.classList.toggle('active', b.getAttribute('data-hk-hemi') === state.hotkeyHemi);
      });
    }

    function renderAll() {
      renderDiagrams();
      renderChecklist();
      renderSummary();
      renderAnatomyCue();
    }

    // Event Wiring — Toolbar controls
    container.querySelectorAll('[data-mod]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.modality = btn.getAttribute('data-mod');
        container.querySelectorAll('[data-mod]').forEach((b) => b.classList.toggle('active', b === btn));
        renderSummary();
      });
    });

    container.querySelectorAll('[data-vmode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.visualMode = btn.getAttribute('data-vmode');
        container.querySelectorAll('[data-vmode]').forEach((b) => b.classList.toggle('active', b === btn));
        renderDiagrams();
      });
    });

    container.querySelectorAll('[data-rstyle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.reportStyle = btn.getAttribute('data-rstyle');
        container.querySelectorAll('[data-rstyle]').forEach((b) => b.classList.toggle('active', b === btn));
        renderSummary();
      });
    });

    container.querySelectorAll('[data-hk-hemi]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.hotkeyHemi = btn.getAttribute('data-hk-hemi');
        syncHotkeyHemiUI();
        ctx.showToast(`Phím tắt đang chấm: ${HEMI_LABEL[state.hotkeyHemi].full}`);
      });
    });

    container.querySelector('#aspectsResetBtn').addEventListener('click', () => {
      state.selected.right.clear();
      state.selected.left.clear();
      renderAll();
      ctx.showToast('Đã đặt lại cả 2 bán cầu về 10/10');
    });

    container.querySelector('#copyReportBtn').addEventListener('click', () => {
      ctx.copyToClipboard(reportOutput.value, 'Đã sao chép kết quả ASPECTS hai bán cầu để dán vào PACS/RIS');
    });

    container.querySelector('#printReportBtn').addEventListener('click', () => {
      window.print();
    });

    // Reference Tabs
    container.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tabId = btn.getAttribute('data-tab');
        state.activeTab = tabId;
        container.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
        container.querySelectorAll('.tab-panel').forEach((p) => p.classList.toggle('active', p.getAttribute('data-panel') === tabId));
      });
    });

    // Keyboard Shortcuts
    const HOTKEY_TO_REGION = {
      c: 'C',
      l: 'L',
      k: 'IC',
      i: 'I',
      '1': 'M1',
      '2': 'M2',
      '3': 'M3',
      '4': 'M4',
      '5': 'M5',
      '6': 'M6'
    };

    function handleKeydown(e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      const key = e.key.toLowerCase();
      if (key === 'r') {
        e.preventDefault();
        state.selected.right.clear();
        state.selected.left.clear();
        renderAll();
        ctx.showToast('Đã đặt lại cả 2 bán cầu (10/10)');
        return;
      }
      if (key === 's') {
        e.preventDefault();
        state.hotkeyHemi = state.hotkeyHemi === 'right' ? 'left' : 'right';
        syncHotkeyHemiUI();
        ctx.showToast(`Phím tắt chuyển sang: ${HEMI_LABEL[state.hotkeyHemi].full}`);
        return;
      }
      if (HOTKEY_TO_REGION[key]) {
        e.preventDefault();
        toggleRegion(state.hotkeyHemi, HOTKEY_TO_REGION[key]);
      }
    }

    document.addEventListener('keydown', handleKeydown);

    // Initial render
    syncHotkeyHemiUI();
    renderAll();

    return function cleanup() {
      document.removeEventListener('keydown', handleKeydown);
    };
  }

  global.MedTools.register({
    id: 'aspects',
    name: 'Thang điểm ASPECTS (Nhồi máu não MCA)',
    shortName: 'ASPECTS — Đột quỵ MCA',
    category: 'Thần kinh • Đột quỵ',
    description: '10 vùng CT/MRI cả 2 bán cầu + sơ đồ tương tác',
    keywords: ['aspects', 'dot quy', 'nhoi mau nao', 'mca', 'ct so nao', 'stroke', 'alberta', '2 ban cau'],
    status: 'ready',
    mount: mountAspectsTool
  });
})(window);
