# 03 · Kế hoạch xây dựng — HOLO Bida

Nguyên tắc:
- **Dựng từ khuôn HOLO**: sao chép **HOLO Eat** (bàn + gọi món), giữ đăng nhập, phân quyền, i18n, giao
  diện sáng / tối & màu, launcher Windows, bộ cài, Docker, CI, sao lưu; thêm **lõi phiên tính giờ** làm
  khuôn cho nhóm tính giờ (Karaoke, Gaming, Sport, Parking).
- **Mỗi giai đoạn kết thúc bằng một bản dùng được.**
- Quy tắc nghiệp vụ theo mã trong `02-dac-ta.md`; test đặt tên theo mã (ví dụ `BR-T07 đổi bàn: …`).
- Giấy phép & miễn trừ bắt buộc theo khuôn (mục 9 `KHUON-DU-AN.md`): `MIEN-TRU-TRACH-NHIEM.md`,
  `DIEU-KHOAN-BO-SUNG.md`, `SECURITY.md`, ô đồng ý ở màn Thiết lập lần đầu.

## Tên

| | Giá trị |
|---|---|
| Tên hiển thị | HOLO Bida |
| Tên kỹ thuật (exe, thư mục dữ liệu, registry, mutex) | `BidaHoloAI` |
| Repo | GitHub `sondv18/holo_bida` (chưa tạo) — thư mục máy `D:/ai_code/holo_bida` |
| Thư mục dữ liệu Windows | `%LOCALAPPDATA%\BidaHoloAI\data` |
| Tiền tố biến môi trường | `BD_` (`BD_DATA_DIR`, `BD_WEB_DIR`, `BD_PORT`, `BD_MODE`, `BD_ALLOW_LAN`, `BD_PUBLIC_HOSTS`) |
| Khóa localStorage | `bd.` |
| Gói | `@bida/shared`, `@bida/web`, `@bida/server` |
| Cổng mặc định | 47980 |
| Ảnh Docker | `ghcr.io/sondv18/holo_bida` |

> Đã phát hành thì **không đổi tên kỹ thuật** (thư mục dữ liệu, exe, registry) — máy đã cài sẽ mất dữ
> liệu. Chỉ đổi tên hiển thị.

## Giai đoạn 0 — Dựng khung ✅
- Sao chép HOLO Eat (bỏ node_modules, release, .git, data) → đổi tên theo bảng trên, phiên bản 0.1.0.
- Vai trò owner / manager / cashier / waiter / bar và bảng quyền mục 9 của `02-dac-ta.md`.
- Migration viết lại từ đầu (chưa phát hành): bàn, bảng giá, phiên tính giờ, tiền.

**Xong khi:** typecheck, lint, test, build qua; đăng nhập được.

## Giai đoạn 1 — Lõi tính giờ + gọi đồ + tiền → bản 0.1 ✅

| STT | Màn hình | Ghi chú |
|---|---|---|
| 1 | Tổng quan | bàn đang chơi, lượt chơi & giờ chơi, doanh thu giờ / đồ, món chờ quầy |
| 2 | Sơ đồ bàn | đồng hồ chạy theo giờ máy chủ, tiền tạm tính, khung giá hiện tại, mở bàn (BR-T01, T08) |
| 3 | Phiên chơi | tạm dừng / tiếp tục / dừng / chơi tiếp / đổi bàn / chỉnh giờ / hội viên / cọc, các đoạn giá, gọi đồ (BR-T03..T10) |
| 4 | Thanh toán | dòng tiền giờ theo đoạn, đồ, hội viên, giảm giá + lý do, trừ cọc, chia tiền nhóm, tiền thối (BR-M01..M07) |
| 5 | Quầy pha chế / Ra đồ | giữ từ HOLO Eat (KDS) |
| 6 | Thực đơn | đồ uống, đồ ăn, **đồ cho thuê** |
| 7 | Bàn & bảng giá | bàn, loại bàn, bảng giá giờ (khung theo thứ, làm tròn, tối thiểu, tạm dừng), khu vực (BR-T02) |
| 8 | Hội viên | % giảm giờ / đồ, tìm theo tên / SĐT / mã thẻ |
| 9 | Ca thu ngân | mở ca, đóng ca & đối soát (BR-C01, C02) |
| 10 | Hóa đơn | tìm / lọc, xem, chứng từ điều chỉnh (BR-K03) |
| 11 | Báo cáo | công suất bàn, giờ chơi theo giờ / loại bàn, doanh thu, ca, xuất Excel (BR-R01..R04) |
| 12 | Nhật ký | ai / lúc nào / cũ–mới / lý do (BR-K01) |
| 13 | Cài đặt | giờ mở cửa, bắt buộc mở ca, sao lưu, dữ liệu mẫu |

**Xong khi:** typecheck, lint, test, build qua; chạy thử trên cổng 47980 với dữ liệu mẫu.

## Giai đoạn 2
In hóa đơn khổ 58 / 80 mm; đặt bàn trước; gói giờ trả trước / thẻ giờ; tích điểm hội viên; kho đồ uống &
giá vốn; báo hết giờ theo hẹn; giải đấu; chuyển một phần đồ giữa các phiên.

## Giai đoạn 3
Nhiều chi nhánh (phân quyền theo chi nhánh, báo cáo gộp); điều khiển đèn bàn qua relay / IoT; khách xem
giờ & gọi đồ bằng QR tại bàn.

## Dùng làm khuôn cho nhóm tính giờ
Sao chép HOLO Bida, đổi tên "bàn" → phòng / máy / sân / chỗ. Giữ nguyên `packages/shared/src/timing.ts`,
`apps/server/src/app/play.ts`, `money.ts`, migration `0004_sessions`, `0005_money` và test `tests/play.test.ts`,
`tests/money.test.ts`, `packages/shared/src/timing.test.ts`. Phần riêng từng ngành thêm ở trên lõi
(Gaming: số dư tài khoản; Sport: đặt sân trước; Parking: vé tháng, vào / ra).

Bản sao **phải đổi tên cookie phiên** `SESSION_COOKIE` ở `apps/server/src/http/app.ts` (HOLO Bida dùng
`bdsid`; ví dụ Karaoke `krsid`): cookie không phân biệt cổng, hai phần mềm chạy cùng `127.0.0.1` mà trùng
tên cookie sẽ đăng xuất lẫn nhau. Đổi cùng lúc với tên kỹ thuật, tiền tố biến môi trường, khóa
localStorage và cổng.
