/**
 * Khung định hướng mở rộng các thang điểm CĐHA & Lâm sàng tiếp theo.
 * Khi triển khai từng công cụ mới, chỉ cần tạo file riêng trong js/tools/<ten-tool>/
 * và gọi window.MedTools.register({...}) với status: 'ready'.
 */
(function (global) {
  'use strict';

  const PLANNED_TOOLS = [
    {
      id: 'pc-aspects',
      name: 'Thang điểm pc-ASPECTS (Tuần hoàn sau)',
      shortName: 'pc-ASPECTS',
      category: 'Thần kinh • Đột quỵ',
      description: 'Đánh giá nhồi máu hệ sống–nền (10 điểm)',
      keywords: ['pc-aspects', 'tuan hoan sau', 'than nao', 'tieu nao', 'pca'],
      summary: 'Chấm điểm 10 điểm cho nhồi máu tuần hoàn sau: Đồi thị (1×2), Thùy chẩm (1×2), Tiểu não (1×2), Cầu não (2), Cuống não (2).'
    },
    {
      id: 'nihss',
      name: 'Thang điểm NIHSS',
      shortName: 'NIHSS',
      category: 'Thần kinh • Đột quỵ',
      description: 'Đánh giá mức độ nặng khiếm khuyết thần kinh (0–42)',
      keywords: ['nihss', 'lam sang', 'dot quy', 'liet'],
      summary: '11 mục đánh giá lâm sàng đột quỵ cấp, tích hợp trực tiếp với ngưỡng chỉ định tiêu sợi huyết và lấy huyết khối cơ học.'
    },
    {
      id: 'bosniak',
      name: 'Phân độ Bosniak (v2019)',
      shortName: 'Bosniak v2019',
      category: 'CĐHA Bụng • Tiết niệu',
      description: 'Phân loại nang thận trên CT/MRI theo v2019',
      keywords: ['bosniak', 'nang than', 'ct bung', 'mri'],
      summary: 'Đánh giá chuẩn hóa nang thận (I, II, IIF, III, IV) dựa trên độ dày thành/vách, ngấm thuốc và nốt đặc.'
    },
    {
      id: 'ti-rads',
      name: 'ACR TI-RADS (Tuyến giáp)',
      shortName: 'ACR TI-RADS',
      category: 'Siêu âm • Tổng quát',
      description: 'Phân tầng nguy cơ nhân tuyến giáp & chỉ định FNA',
      keywords: ['tirads', 'ti-rads', 'tuyen giap', 'sieu am', 'fna'],
      summary: 'Chấm điểm 5 đặc điểm siêu âm (thành phần, độ hồi âm, hình dạng, bờ, nốt tăng âm) và khuyến cáo theo dõi / chọc hút FNA.'
    }
  ];

  PLANNED_TOOLS.forEach((item) => {
    global.MedTools.register({
      id: item.id,
      name: item.name,
      shortName: item.shortName,
      category: item.category,
      description: item.description,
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
// 1. Tạo thư mục js/tools/${esc(item.id)}/
// 2. Đăng ký qua window.MedTools.register({ id: '${esc(item.id)}', status: 'ready', mount(el, ctx) { ... } })
// 3. Nhúng thẻ &lt;script defer src="js/tools/${esc(item.id)}/..."&gt; trong index.html</div>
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
