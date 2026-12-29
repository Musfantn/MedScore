# MedScore CĐHA — Bộ Công Cụ Chấm Điểm Lâm Sàng & Đọc Phim

Ứng dụng web nhẹ, **chạy hoàn toàn offline** (mở trực tiếp `index.html` trên máy trạm đọc phim PACS hoặc triển khai lên bất kỳ máy chủ tĩnh nào như GitHub Pages, Nginx, IIS) với kiến trúc mô-đun dễ mở rộng.

## Danh sách 11 công cụ đã sẵn sàng sử dụng

### Thần kinh • Đột quỵ
1. **ASPECTS (Nhồi máu não cấp vùng MCA)** — Sơ đồ 2 lát cắt tương tác đồng thời cả 2 bán cầu (P & T), 3 chế độ hiển thị (*Vùng chuẩn / Bản đồ màu / Viền CT*), tự tách điểm, nhận định và báo cáo.
2. **ICH Score + ABC/2 (Hemphill 2001)** — Tính nhanh thể tích khối máu tụ theo công thức `A×B×C/2` (nhập cm hoặc số lát cắt × bề dày mm), tự động đánh giá ngưỡng `≥ 30 mL` và tỷ lệ tử vong 30 ngày.

### Chấn thương • Cấp cứu
3. **AAST 2018 — Chấn thương Gan & Lách** — Phân độ I–V riêng cho Gan và Lách kèm sơ đồ minh họa, tích hợp tổn thương mạch máu & thoát mạch chủ động (*active bleeding*).
4. **Tiêu chuẩn Wells (DVT & PE)** — Đánh giá cả huyết khối tĩnh mạch sâu chi dưới (DVT) và thuyên tắc động mạch phổi (PE) theo phân tầng 2 mức & 3 mức.
5. **Viêm tụy cấp (Balthazar CTSI / mCTSI Mortele 2004 / Revised Atlanta 2012)** — Tính song song CTSI & mCTSI và phân loại ổ dịch `APFC`, `Pseudocyst`, `ANC`, `WON`.

### Cơ xương khớp (MSK)
6. **Phân loại gãy xương dài AO/OTA 2018** — Xây dựng mã chuẩn (`1`, `2R`, `2U`, `3`, `4`, `4F`, `44` cổ chân Weber A/B/C), sơ đồ xương dài minh họa trực quan đoạn gãy và hình thái `A/B/C`.
7. **Phân độ hoại tử chỏm xương đùi Ficat–Arlet (0–IV / A–F)** — Đánh giá độc lập 2 khớp háng Phải/Trái kèm sơ đồ minh họa dấu hiệu đường đôi MRI, xơ xương/nang, dấu hiệu liềm sáng (*Crescent sign*) và thoái hóa thứ phát.

### Hệ thống RADS (ACR)
8. **ACR Lung-RADS v2022** — Tính đường kính trung bình nốt đặc, bán đặc (kèm phần đặc), kính mờ (GGN), đường thở, kén không điển hình; hỗ trợ `0`, `1`, `4X`, `S` và lịch theo dõi LDCT.
9. **ACR CT/MRI LI-RADS v2018** — Bảng chẩn đoán tương tác tự tô sáng ô kết quả (`LR-3/4/5`), hỗ trợ quy tắc `10–19 mm` (*vỏ → LR-4; thải thuốc/tăng trưởng → LR-5*), hiệu chỉnh đặc điểm phụ (không vượt quá `LR-4`) và phân loại trực tiếp (`LR-NC/1/2/TIV/M`).
10. **ACR PI-RADS v2.1** — Sơ đồ vùng tuyến tiền liệt tương tác (`PZ` / `TZ`), quy tắc nâng bậc `2+1` & `3+1` ở TZ, `DCE` ở PZ, nâng `4 → 5` khi `≥ 15 mm / EPE` và máy tính mật độ **PSAD**.
11. **ACR O-RADS (US v2022 & MRI)** — Phân loại khối buồng trứng/phần phụ theo tình trạng mãn kinh, kích thước `10 cm`, số lượng nhú, Color Score `1–4` và cổ trướng/nốt phúc mạc.

### Các thang điểm định hướng mở rộng tiếp theo
- `pc-ASPECTS`, `NIHSS`, `Bosniak v2019`, `ACR TI-RADS`.

## Cách sử dụng
- Mở trực tiếp tệp `index.html` bằng trình duyệt bất kỳ (Chrome, Edge, Firefox) — **không cần Node.js hay kết nối Internet**.
- Hoặc chia sẻ nội bộ trong khoa:
  ```powershell
  python -m http.server 8080
  ```
- Hỗ trợ chuyển đổi **Chế độ PACS (Tối)** / **Chế độ Sáng**, tìm kiếm nhanh thang điểm ở thanh bên trái, và sao chép 1 chạm báo cáo chuẩn PACS/RIS.

## Cấu trúc dự án
```text
├── index.html
├── css/styles.css
└── js/
    ├── core/
    │   ├── registry.js          # Bộ đăng ký & định tuyến công cụ (window.MedTools)
    │   └── ui-helpers.js        # Thành phần giao diện dùng chung (window.MedUI)
    ├── tools/
    │   ├── aspects/             # Công cụ ASPECTS hai bán cầu tương tác
    │   ├── ich-score.js
    │   ├── aast-liver-spleen.js
    │   ├── wells.js
    │   ├── pancreatitis.js
    │   ├── ao-ota.js
    │   ├── ficat-arlet.js
    │   ├── lung-rads.js
    │   ├── li-rads.js
    │   ├── pi-rads.js
    │   ├── o-rads.js
    │   └── roadmap-tools.js
    └── app.js
```
