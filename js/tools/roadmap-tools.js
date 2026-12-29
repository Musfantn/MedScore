/**
 * Khung định hướng mở rộng các thang điểm CĐHA & Lâm sàng tiếp theo.
 * Khi triển khai từng công cụ mới, chỉ cần tạo file riêng trong js/tools/<ten-tool>.js
 * và gọi window.MedTools.register({...}) với status: 'ready'.
 */
(function (global) {
  'use strict';

  const PLANNED_TOOLS = [
    {
      id: 'nihss',
      name: 'Thang điểm NIHSS',
      shortName: 'NIHSS',
      category: 'Thần kinh • Đột quỵ',
      description: 'Đánh giá mức độ nặng khiếm khuyết thần kinh (0–42)',
      modalities: ['CT', 'MRI'],
      keywords: ['nihss', 'lam sang', 'dot quy', 'liet'],
      summary: '11 mục đánh giá lâm sàng đột quỵ cấp, tích hợp trực tiếp với ngưỡng chỉ định tiêu sợi huyết và lấy huyết khối cơ học.'
    },
    {
      id: 'cad-rads',
      name: 'ACR CAD-RADS 2.0 (Động mạch vành)',
      shortName: 'CAD-RADS 2.0',
      category: 'Hệ thống RADS (ACR)',
      description: 'Đánh giá hẹp mạch vành trên CTA (0–5, P1–P4)',
      modalities: ['CT'],
      keywords: ['cad-rads', 'cadrads', 'mach vanh', 'cta', 'coronary'],
      summary: 'Phân loại mức độ hẹp động mạch vành (0–5), gánh nặng mảng xơ vữa (P1–P4) và các ký hiệu S/G/V/E/HRP.'
    }
  ];

  PLANNED_TOOLS.forEach((item) => {
    global.MedTools.register({
      id: item.id,
      name: item.name,
      shortName: item.shortName,
      category: item.category,
      description: item.description,
      modalities: item.modalities,
      keywords: item.keywords,
      status: 'planned',
      mount: function (container, ctx) {
        const esc = global.MedTools.escapeHtml;
        container.innerHTML = `
          <div class="card roadmap-view">
            <span class="nav-pill nav-pill-soon" style="font-size:11.5px;padding:4px 10px;">Sẵn sàng mở rộng mô-đun</span>
            <h2 style="margin-top:12px;">${esc(item.name)}</h2>
            <p>${esc(item.summary)}</p>
            <div class="code-snippet">// Cách tích hợp công cụ "${esc(item.id)}" vào bộ MedScore CĐHA:
// 1. Tạo file js/tools/${esc(item.id)}.js
// 2. Đăng ký qua window.MedTools.register({ id: '${esc(item.id)}', status: 'ready', mount(el, ctx) { ... } })
// 3. Nhúng thẻ &lt;script defer src="js/tools/${esc(item.id)}.js"&gt; trong index.html</div>
            <button type="button" id="backToAspectsBtn" class="btn btn-primary">Quay lại công cụ ASPECTS</button>
          </div>
        `;
        const backBtn = container.querySelector('#backToAspectsBtn');
        if (backBtn) {
          backBtn.addEventListener('click', () => ctx.selectTool('aspects'));
        }
      }
    });
  });
})(window);
