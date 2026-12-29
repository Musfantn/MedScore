/**
 * Dữ liệu y khoa chuẩn cho thang điểm ASPECTS (Alberta Stroke Program Early CT Score)
 * Nguồn tham chiếu:
 * - Barber PA et al. Lancet 2000;355:1670–1674 (Calgary Stroke Program)
 * - Pexman JHW et al. AJNR Am J Neuroradiol 2001;22:1534–1542
 * - Quyết định 5331/QĐ-BYT (2020) — Bộ Y tế Việt Nam & Hội Đột quỵ Việt Nam
 * - AHA/ASA Guidelines & ESO Guidelines (cập nhật thử nghiệm lõi lớn SELECT2, ANGEL-ASPECT, TENSION, RESCUE-Japan LIMIT)
 * - Radiopaedia.org — ASPECTS scoring rules
 */
(function (global) {
  'use strict';

  const ASPECTS_REGIONS = [
    // Tầng nhân xám trung ương — Cấu trúc dưới vỏ (3 vùng)
    {
      id: 'C',
      code: 'C',
      nameVi: 'Nhân đuôi (đầu nhân đuôi)',
      nameEn: 'Caudate head',
      level: 'ganglionic',
      group: 'subcortical',
      hotkey: 'C',
      atlasFill: 'rgba(251, 146, 60, 0.42)',
      atlasStroke: '#fb923c',
      artery: 'Động mạch hồi quy Heubner / nhánh đậu-vân trong',
      landmarks: 'Tạo thành bờ ngoài sừng trán não thất bên, nằm trong cánh tay trước bao trong.',
      earlySigns: 'Mất ranh giới giữa đầu nhân đuôi và cánh tay trước bao trong; giảm đậm độ so với bên đối diện.'
    },
    {
      id: 'L',
      code: 'L',
      nameVi: 'Nhân bèo (bèo sẫm & cầu nhạt)',
      nameEn: 'Lentiform nucleus',
      level: 'ganglionic',
      group: 'subcortical',
      hotkey: 'L',
      atlasFill: 'rgba(250, 204, 21, 0.38)',
      atlasStroke: '#facc15',
      artery: 'Các nhánh đậu-vân ngoài (đoạn M1 MCA)',
      landmarks: 'Khối hình chêm nằm giữa bao trong (phía trong) và bao ngoài (phía ngoài).',
      earlySigns: 'Mờ hoặc xóa nhòa bờ nhân bèo (obscuration of lentiform nucleus) — dấu hiệu rất sớm khi tắc đoạn gần M1.'
    },
    {
      id: 'IC',
      code: 'IC',
      nameVi: 'Bao trong (chủ yếu cánh tay sau)',
      nameEn: 'Internal capsule (posterior limb)',
      level: 'ganglionic',
      group: 'subcortical',
      hotkey: 'K',
      atlasFill: 'rgba(244, 114, 182, 0.42)',
      atlasStroke: '#f472b6',
      artery: 'Nhánh đậu-vân & động mạch mạch mạc trước',
      landmarks: 'Dải chất trắng hình chữ V nằm giữa nhân đuôi/đồi thị (trong) và nhân bèo (ngoài). Lưu ý: Đồi thị KHÔNG tính điểm.',
      earlySigns: 'Giảm đậm độ cánh tay sau hoặc gối bao trong. Tổn thương IC liên quan mật thiết đến di chứng liệt vận động nặng.'
    },
    // Tầng nhân xám trung ương — Vỏ não & Vỏ đảo (4 vùng)
    {
      id: 'I',
      code: 'I',
      nameVi: 'Dải vỏ đảo',
      nameEn: 'Insular ribbon',
      level: 'ganglionic',
      group: 'cortical',
      hotkey: 'I',
      atlasFill: 'rgba(52, 211, 153, 0.42)',
      atlasStroke: '#34d399',
      artery: 'Nhánh đoạn M2 MCA trong rãnh Sylvius',
      landmarks: 'Dải vỏ não uốn cong ngay phía ngoài bao ngoài/bao cực ngoài, tạo thành bờ trong rãnh Sylvius.',
      earlySigns: 'Dấu hiệu mất dải vỏ đảo (Insular ribbon sign) — mất ranh giới chất xám–trắng vùng đảo; rất nhạy trong tắc MCA cấp.'
    },
    {
      id: 'M1',
      code: 'M1',
      nameVi: 'Vỏ não MCA trước (nắp trán)',
      nameEn: 'Anterior MCA cortex (frontal operculum)',
      level: 'ganglionic',
      group: 'cortical',
      hotkey: '1',
      atlasFill: 'rgba(56, 189, 248, 0.30)',
      atlasStroke: '#38bdf8',
      artery: 'Ngành trên MCA (nhánh trán dưới)',
      landmarks: 'Vùng vỏ não hồi trán dưới / nắp trán nằm ngay phía trước cực trước rãnh Sylvius và vỏ đảo.',
      earlySigns: 'Giảm đậm độ vỏ não trán dưới, mất ranh giới chất xám–trắng hoặc xóa rãnh cuộn não.'
    },
    {
      id: 'M2',
      code: 'M2',
      nameVi: 'Vỏ não MCA bên (thái dương trước)',
      nameEn: 'MCA cortex lateral to insular ribbon',
      level: 'ganglionic',
      group: 'cortical',
      hotkey: '2',
      atlasFill: 'rgba(45, 212, 191, 0.28)',
      atlasStroke: '#2dd4bf',
      artery: 'Nhánh thái dương trước / giữa MCA',
      landmarks: 'Vùng vỏ não thùy thái dương trước – giữa nằm ngay phía ngoài dải vỏ đảo qua rãnh Sylvius.',
      earlySigns: 'Mất ranh giới vỏ–dưới vỏ và xóa rãnh cuộn não thùy thái dương bên.'
    },
    {
      id: 'M3',
      code: 'M3',
      nameVi: 'Vỏ não MCA sau (thái dương sau)',
      nameEn: 'Posterior MCA cortex',
      level: 'ganglionic',
      group: 'cortical',
      hotkey: '3',
      atlasFill: 'rgba(129, 140, 248, 0.30)',
      atlasStroke: '#818cf8',
      artery: 'Ngành dưới MCA (nhánh thái dương sau)',
      landmarks: 'Vùng vỏ não thùy thái dương sau nằm phía sau cực sau rãnh Sylvius, giáp ranh giới vùng cấp máu PCA.',
      earlySigns: 'Giảm đậm độ nhu mô hoặc phù xóa rãnh cuộn não thùy thái dương sau.'
    },
    // Tầng trên nhân xám — Vỏ não bán cầu cao (3 vùng)
    {
      id: 'M4',
      code: 'M4',
      nameVi: 'Vỏ não MCA trước trên (trán cao)',
      nameEn: 'Anterior MCA territory superior to M1',
      level: 'supraganglionic',
      group: 'cortical',
      hotkey: '4',
      atlasFill: 'rgba(56, 189, 248, 0.30)',
      atlasStroke: '#38bdf8',
      artery: 'Ngành trên MCA (nhánh trán lên / trước trung tâm)',
      landmarks: 'Nằm trên lát cắt ngang thân não thất bên, ngay phía trên vùng M1 (ngoài dải cạnh đường giữa của ACA).',
      earlySigns: 'Mất ranh giới chất xám–trắng và xóa rãnh cuộn não thùy trán phần cao phía ngoài.'
    },
    {
      id: 'M5',
      code: 'M5',
      nameVi: 'Vỏ não MCA bên trên (trán–đỉnh bên)',
      nameEn: 'Lateral MCA territory superior to M2',
      level: 'supraganglionic',
      group: 'cortical',
      hotkey: '5',
      atlasFill: 'rgba(45, 212, 191, 0.28)',
      atlasStroke: '#2dd4bf',
      artery: 'Nhánh trung tâm & đỉnh trước MCA',
      landmarks: 'Nằm ngay phía trên vùng M2 (vùng hồi trước–sau trung tâm và thùy đỉnh bên, ngang thân não thất bên).',
      earlySigns: 'Giảm đậm độ vỏ–dưới vỏ vùng quanh rãnh trung tâm và thùy đỉnh bên.'
    },
    {
      id: 'M6',
      code: 'M6',
      nameVi: 'Vỏ não MCA sau trên (đỉnh sau)',
      nameEn: 'Posterior MCA territory superior to M3',
      level: 'supraganglionic',
      group: 'cortical',
      hotkey: '6',
      atlasFill: 'rgba(129, 140, 248, 0.30)',
      atlasStroke: '#818cf8',
      artery: 'Nhánh đỉnh sau / hồi góc MCA',
      landmarks: 'Nằm ngay phía trên vùng M3 (thùy đỉnh sau cao, phía trước ranh giới vùng cấp máu PCA).',
      earlySigns: 'Xóa rãnh cuộn não, giảm đậm độ vùng đỉnh sau trên lát cắt trên nhân xám.'
    }
  ];

  const REGION_MAP = {};
  ASPECTS_REGIONS.forEach((r) => {
    REGION_MAP[r.id] = r;
  });

  /**
   * Phân tầng lâm sàng cập nhật theo Bộ Y tế VN (QĐ 5331/QĐ-BYT), AHA/ASA & ESO
   */
  function getClinicalTier(score) {
    if (score >= 8) {
      return {
        id: 'good',
        range: '8 – 10 điểm',
        label: 'Lõi nhồi máu nhỏ / chưa rõ',
        summary: 'Tổn thương thiếu máu sớm tối thiểu hoặc chưa ghi nhận trên phim. Tiên lượng kết cục thần kinh tốt, giảm thời gian nằm viện và tỷ lệ tử vong khi tái thông kịp thời.',
        bullets: [
          'Tiêu sợi huyết tĩnh mạch (IVT): Đạt lợi ích rõ rệt nhất ở nhóm ASPECTS ≥ 8 nếu trong cửa sổ ≤ 4,5 giờ và không có chống chỉ định (đã loại trừ xuất huyết não).',
          'Lấy huyết khối cơ học (EVT): Đạt tiêu chuẩn mạnh (Mức khuyến cáo IA) nếu có tắc mạch lớn tuần hoàn trước (ICA, M1, M2 gần), tuổi ≥ 18, mRS nền 0–1 và NIHSS ≥ 6 trong cửa sổ 0–6 giờ (hoặc mở rộng 6–24 giờ khi có hình ảnh học chọn lọc).'
        ]
      };
    }
    if (score >= 6) {
      return {
        id: 'mod',
        range: '6 – 7 điểm',
        label: 'Tổn thương mức độ trung bình',
        summary: 'Đã có tổn thương thiếu máu sớm mức độ trung bình trong vùng chi phối MCA; nguy cơ chuyển dạng xuất huyết cao hơn nhóm ≥ 8 nhưng vẫn nằm trong ngưỡng kinh điển hưởng lợi rõ từ tái thông.',
        bullets: [
          'Lấy huyết khối cơ học (EVT): Đạt ngưỡng kinh điển ASPECTS ≥ 6 theo Bộ Y tế Việt Nam (QĐ 5331/QĐ-BYT), AHA/ASA và ESO cho tắc mạch lớn tuần hoàn trước (0–6 giờ, và mở rộng 6–16/24 giờ kèm đánh giá tưới máu CTP/MRP).',
          'Tiêu sợi huyết tĩnh mạch (IVT): Theo phân tích từ NINDS rtPA & ECASS-II, KHÔNG loại trừ đơn độc chỉ định IVT chỉ dựa vào điểm ASPECTS nếu bệnh nhân đủ tiêu chuẩn lâm sàng và không có chống chỉ định.',
          'Thận trọng khi cân nhắc dùng chống đông sớm (ví dụ nhồi máu nguồn gốc tim) do nguy cơ xuất huyết chuyển dạng tăng khi ASPECTS < 8.'
        ]
      };
    }
    if (score >= 3) {
      return {
        id: 'large',
        range: '3 – 5 điểm',
        label: 'Lõi nhồi máu lớn (Large Core)',
        summary: 'Vùng nhồi máu sớm lan rộng, nguy cơ phù não và xuất huyết chuyển dạng tăng cao rõ rệt; cần cân nhắc cá thể hóa cẩn trọng (lưu ý ASPECTS > 3 vẫn ghi nhận tỷ lệ sống còn ban đầu ~94%).',
        bullets: [
          'Cập nhật y học chứng cứ (SELECT2, ANGEL-ASPECT, RESCUE-Japan LIMIT, TENSION & khuyến cáo AHA/ASA, ESO mới): Có thể cân nhắc lấy huyết khối cơ học (EVT) ở bệnh nhân chọn lọc (tắc ICA/M1, mRS trước đột quỵ 0–1, lõi ≥ 50 mL nhưng không hiệu ứng choán chỗ nặng) nhằm giảm mức độ tàn phế.',
          'Tiêu sợi huyết (IVT) & Chống đông: Nguy cơ chuyển dạng xuất huyết có triệu chứng tăng cao đặc biệt khi ASPECTS < 5; không dùng chống đông sớm thường quy và cần cân nhắc kỹ lợi ích – nguy cơ của IVT.',
          'Khuyến nghị hội chẩn đa chuyên khoa (Đột quỵ – CĐHA – Can thiệp thần kinh) và theo dõi sát dấu hiệu phù não.'
        ]
      };
    }
    return {
      id: 'severe',
      range: '0 – 2 điểm',
      label: 'Tổn thương lan tỏa rất rộng',
      summary: 'Thiếu máu sớm gần như toàn bộ vùng chi phối động mạch não giữa (MCA). Nguy cơ phù não ác tính và xuất huyết chuyển dạng rất cao.',
      bullets: [
        'Lợi ích từ can thiệp tái thông (IVT/EVT) rất hạn chế và nguy cơ biến chứng chảy máu cao; phần lớn các phác đồ không khuyến cáo tái thông thường quy ở nhóm ASPECTS 0–2 (trừ cân nhắc cực kỳ cá thể hóa tại trung tâm chuyên sâu).',
        'Ưu tiên điều trị hồi sức thần kinh tích cực, theo dõi sát tình trạng tri giác và phát hiện sớm hội chứng tăng áp lực nội sọ / nhồi máu MCA ác tính để hội chẩn ngoại thần kinh kịp thời.'
      ]
    };
  }

  const REFERENCES = [
    {
      citation: 'Barber PA, Demchuk AM, Zhang J, Buchan AM. Validity and reliability of a quantitative computed tomography score in predicting outcome of hyperacute stroke before thrombolytic therapy. ASPECTS Study Group. The Lancet. 2000;355(9216):1670–1674.'
    },
    {
      citation: 'Pexman JHW, Barber PA, Hill MD, et al. Use of the Alberta Stroke Program Early CT Score (ASPECTS) for assessing CT scans in patients with acute stroke. AJNR Am J Neuroradiol. 2001;22(8):1534–1542.'
    },
    {
      citation: 'Calgary Stroke Program — ASPECTS Training & Standardization (aspectsinacuteischemicstroke.com): Quy chuẩn lát cắt nhân xám (Ganglionic), trên nhân xám (Supraganglionic) và thiết lập cửa sổ đột quỵ (Stroke Window).'
    },
    {
      citation: 'Bộ Y tế Việt Nam. Quyết định số 5331/QĐ-BYT ngày 23/12/2020 về việc ban hành tài liệu chuyên môn "Hướng dẫn chẩn đoán và xử trí đột quỵ não" & Khuyến cáo Hội Đột quỵ Việt Nam.'
    },
    {
      citation: 'Powers WJ, Rabinstein AA, Ackerson T, et al. Guidelines for the Early Management of Patients With Acute Ischemic Stroke (AHA/ASA) & bằng chứng NINDS/ECASS-II, nhóm lõi lớn (ASPECTS 3–5): SELECT2 (Sarraj et al., NEJM 2023), ANGEL-ASPECT (Huo et al., NEJM 2023), TENSION (Bendszus et al., Lancet 2023), RESCUE-Japan LIMIT (Yoshimura et al., NEJM 2022).'
    },
    {
      citation: 'Radiopaedia.org — Alberta Stroke Program Early CT Score (ASPECTS): Quy tắc 2 lát cắt liên tiếp, cài đặt cửa sổ W: 30–40 HU / L: 30–35 HU và bản đồ vùng chuẩn.'
    },
    {
      citation: 'Tài liệu tham khảo trực quan trong nước đã đối chiếu & chuẩn hóa: Hội Hồi sức Cấp cứu và Chống độc Việt Nam (hscc.vn — mục ASPECTS), Phòng thí nghiệm Kỹ thuật Y sinh iBME ĐH Bách khoa Hà Nội (lab.ibme.edu.vn) và bsquang.net/ASPECTS (đã hiệu chỉnh chuẩn hóa các điểm sai khác như loại trừ đồi thị khỏi IC và giữ đúng phân chia 2 tầng M1–M6 của Calgary Stroke Program).'
    }
  ];

  global.AspectsData = {
    REGIONS: ASPECTS_REGIONS,
    REGION_MAP,
    getClinicalTier,
    REFERENCES
  };
})(window);
