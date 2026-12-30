# MedScore CĐHA — Bộ Công Cụ Chấm Điểm Lâm Sàng & Đọc Phim

Ứng dụng web nhẹ, **chạy hoàn toàn offline** (mở trực tiếp `index.html` trên máy trạm đọc phim PACS hoặc qua GitHub Pages tại `https://musfantn.github.io/MedScore/`) với kiến trúc mô-đun dễ mở rộng và **bộ lọc nhanh theo phương thức (`Tất cả | CT | MRI | US | X-Ray`)**.

## Danh sách 23 công cụ đã sẵn sàng sử dụng

### Thần kinh • Đột quỵ (5)
1. **ASPECTS (Nhồi máu não cấp vùng MCA)** `[CT, MRI]` — Sơ đồ 2 lát cắt tương tác đồng thời cả 2 bán cầu (P & T), 3 chế độ hiển thị (*Vùng chuẩn / Bản đồ màu / Viền CT*).
2. **pc-ASPECTS (Tuần hoàn sau)** `[CT, MRI]` — Sơ đồ SVG 8 vùng hệ sống–nền (10đ, Cuống não & Cầu não `-2đ`).
3. **NIHSS (0–42)** `[CT, MRI]` — 11 mục (15 tiểu mục) đột quỵ cấp, hỗ trợ đánh dấu `UN`, quy tắc hôn mê (`1a=3`) & cảnh báo ngưỡng `EVT/LVO`.
4. **ICH Score + ABC/2 (Hemphill 2001)** `[CT]` — Máy tính thể tích theo `mm` (`A×B×C / 2000`) & tỷ lệ tử vong 30 ngày.
5. **Fazekas & Scheltens MTA** `[MRI]` — Bệnh chất trắng mạch máu nhỏ (0–3) & teo hải mã theo ngưỡng tuổi 75 (0–4).

### Chấn thương • Cấp cứu (4)
6. **AAST 2018 — Gan & Lách** `[CT]` — Độ I–V kèm tổn thương mạch máu / thoát mạch chủ động.
7. **AAST 2018 — Thận** `[CT]` — Độ I–V, cân Gerota, đường bài xuất nước tiểu & mạch máu cuống thận.
8. **Tiêu chuẩn Wells (DVT & PE)** `[US, CT]` — Phân tầng 2 mức & 3 mức kèm lộ trình Doppler / CTPA.
9. **Viêm tụy cấp (CTSI / mCTSI / Atlanta 2012)** `[CT]` — Balthazar CTSI, Modified CTSI Mortele 2004 & `APFC / Pseudocyst / ANC / WON`.

### CĐHA Bụng • Tiết niệu & Lồng ngực (3)
10. **Bosniak v2019 (Nang thận)** `[CT, MRI]` — Định lượng bề dày thành/vách (`≤2, 3, ≥4 mm`), số vách, HU & nốt ngấm thuốc.
11. **Modified Hinchey (Viêm túi thừa)** `[CT]` — Độ `0, Ia, Ib, II, III, IV` & ngưỡng dẫn lưu áp-xe qua da.
12. **Fleischner Society 2017** `[CT]` — Lịch theo dõi nốt phổi **tình cờ** (đặc / bán đặc / kính mờ) theo nguy cơ thấp/cao.

### Cơ xương khớp — MSK (5)
13. **AO/OTA 2018 (Gãy xương dài)** `[X-Ray, CT]` — Mã hóa `1, 2R, 2U, 3, 4, 4F, 44` kèm sơ đồ xương dài SVG.
14. **Ficat–Arlet (Hoại tử chỏm xương đùi)** `[X-Ray, MRI]` — Giai đoạn `0–IV` (2 bên háng) & dấu hiệu *Crescent sign*.
15. **Kellgren–Lawrence (Khớp gối)** `[X-Ray]` — Độ `0–4` độc lập 2 khớp gối Phải / Trái kèm sơ đồ SVG.
16. **Salter–Harris (Sụn tiếp hợp trẻ em)** `[X-Ray]` — Loại `I–V` (*S–A–L–T–R*) kèm sơ đồ SVG.
17. **MRI Cột sống (Pfirrmann & MSU)** `[MRI]` — Thoái hóa đĩa đệm `I–V` & vị trí thoát vị `1–3 × A–C` tương tác SVG.

### Hệ thống RADS — ACR (6)
18. **ACR Lung-RADS v2022** `[CT]` — Nốt phổi LDCT tầm soát (`0, 1, 2, 3, 4A, 4B, 4X, S`).
19. **ACR CT/MRI LI-RADS v2018** `[CT, MRI]` — Bảng chẩn đoán tự tô sáng ô (`LR-1` → `LR-5`, `LR-TIV`, `LR-M`).
20. **ACR PI-RADS v2.1** `[MRI]` — Sơ đồ `PZ / TZ`, quy tắc `2+1`, `3+1`, `EPE` & máy tính **PSAD**.
21. **ACR O-RADS (US v2022 & MRI)** `[US, MRI]` — Phân loại khối buồng trứng/phần phụ & Color Score `1–4`.
22. **ACR TI-RADS 2017** `[US]` — 5 đặc điểm siêu âm tuyến giáp, `TR1–TR5` & ngưỡng `FNA` / theo dõi.
23. **ACR BI-RADS (Ấn bản 5)** `[US, X-Ray, MRI]` — Từ vựng tuyến vú, mật độ A–D & phân loại `0–6`.

### Định hướng mở rộng tiếp theo
- `CAD-RADS 2.0`.

## Cách sử dụng
- Mở trực tiếp tệp `index.html` trên trình duyệt (Chrome, Edge, Firefox) — **không cần Node.js hay kết nối Internet**.
- Hoặc chạy nội bộ: `python -m http.server 8080`.
