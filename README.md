# HOLO Bida

Phần mềm quản lý **quán bida**: bảng giá giờ thường / cao điểm theo thứ trong tuần, đồng hồ bàn chạy theo giờ máy chủ (khôi phục sau mất kết nối), tạm dừng theo chính sách, đổi bàn giữ từng đoạn giá, chỉnh giờ có quyền và lý do, gọi đồ & thuê cơ, cọc, hội viên, chia tiền nhóm, ca thu ngân, báo cáo công suất bàn. Chạy trên máy Windows không cần mạng (điện thoại, máy tính bảng trong quán vào qua Wi-Fi) hoặc trên VPS gắn tên miền. Là khuôn cho nhóm tính giờ (Karaoke, Gaming, Sport, Parking).

Giấy phép: GPL-3.0-or-later. Cùng khuôn với HOLO POS, HOLO Salon và HOLO Content.

## Cách quán dùng

```
Mở bàn → đồng hồ chạy → gọi đồ / thuê cơ / tạm dừng / đổi bàn / thu cọc → dừng giờ → thanh toán (chia người trả) → dọn bàn
```

Lõi phiên tính giờ: mỗi phiên gồm các đoạn chơi (một bàn, một bảng giá chốt lúc bắt đầu), tiền giờ tách lát theo khung giá / ngày / bàn, làm tròn và tối thiểu trên tổng phiên. Đặc tả: [docs/02-dac-ta.md](docs/02-dac-ta.md). Kế hoạch: [docs/03-ke-hoach.md](docs/03-ke-hoach.md).

## Trạng thái

Bản 0.1: sơ đồ bàn với đồng hồ, bảng giá giờ, phiên chơi (tạm dừng / dừng / chơi tiếp / đổi bàn / chỉnh giờ), gọi đồ + thuê cơ + màn quầy, cọc, hội viên, thanh toán & chia tiền, hóa đơn + chứng từ điều chỉnh, ca thu ngân & đối soát, báo cáo + Excel, nhật ký thao tác, sao lưu, dữ liệu mẫu; vai trò Chủ quán / Quản lý / Thu ngân / Phục vụ / Quầy; giao diện sáng/tối, tiếng Việt/English; bản Windows và VPS. In hóa đơn khổ nhỏ, đặt bàn trước, gói giờ, nhiều chi nhánh: giai đoạn 2–3.

## Chạy khi phát triển

Cần Node 26 và pnpm 10.

```bash
pnpm install
pnpm dev          # máy chủ :47980 (tsx watch) + giao diện Vite :5180
pnpm typecheck && pnpm lint && pnpm test
pnpm build        # apps/web/dist + apps/server/dist/main.cjs
```

Chạy bản đã build:

```bash
BD_WEB_DIR=apps/web/dist node apps/server/dist/main.cjs
```

Mở trình duyệt tại địa chỉ máy chủ in ra, tạo tài khoản chủ quán.

## Cài trên VPS

```bash
curl -fsSL https://raw.githubusercontent.com/sondv18/holo_bida/main/deploy/install.sh -o install.sh
sudo bash install.sh
```

Docker + Caddy (HTTPS tự động), sao lưu hằng ngày. Chi tiết: [docs/04-cai-dat-vps.md](docs/04-cai-dat-vps.md).

## Biến môi trường

| Biến | Ý nghĩa | Mặc định |
|---|---|---|
| `BD_DATA_DIR` | Thư mục dữ liệu (`bida.db`, `secret.key`, log) | `%LOCALAPPDATA%\BidaHoloAI\data` hoặc `~/.local/share/BidaHoloAI/data` |
| `BD_PORT` | Cổng | 47980 (chế độ máy tự tìm cổng trống) |
| `BD_WEB_DIR` | Thư mục giao diện đã build | — |
| `BD_SECRET` | Chuỗi bí mật để mã hóa thông tin nhạy cảm (nên đặt trên VPS); nếu trống tự sinh `secret.key` | — |
| `BD_MODE` | `desktop` hoặc `server` (VPS) | desktop |
| `BD_PUBLIC_HOSTS` | Tên miền được phép (chế độ server) | — |
| `BD_SETUP_TOKEN` | Mã bắt buộc khi tạo tài khoản chủ trên VPS | sinh ngẫu nhiên, in ra log và file `setup-token.txt` |
| `BD_HOST`, `BD_ALLOW_LAN` | Địa chỉ lắng nghe (server); cho máy khác trong LAN truy cập (desktop) | 127.0.0.1 ở desktop, 0.0.0.0 ở server |
| `BD_SECURE_COOKIE`, `BD_TRUST_PROXY` | Cookie chỉ qua HTTPS; IP proxy tin cậy (sau Caddy/Nginx) | 1; loopback,uniquelocal |
| `BD_BACKUP_DIR`, `BD_BACKUP_KEEP` | Thư mục sao lưu hằng ngày; số bản giữ lại | `<dữ liệu>/backups`; 14 |

## Cấu trúc

```
apps/server     Fastify 5 + node:sqlite, API /api/v1
apps/web        React 19 + Vite + Tailwind 4 + TanStack Query
packages/shared Kiểu dữ liệu, Zod, vai trò/quyền, bản dịch
tests           Test API bằng vitest
docs            Mô tả, đặc tả, kế hoạch
```

Tài liệu chi tiết: [docs/README.md](docs/README.md).

## Miễn trừ trách nhiệm, điều khoản bổ sung, bảo mật

HOLO Bida được cung cấp **nguyên trạng, không có bảo hành**. Tác giả chỉ chịu trách nhiệm về bản phát hành chính thức tại kho mã này; **bản do người khác sửa đổi, đóng gói lại hoặc tải từ nguồn khác thuộc trách nhiệm của người sửa đổi, phân phối**, kể cả lỗi bảo mật do họ gây ra.

- [MIEN-TRU-TRACH-NHIEM.md](MIEN-TRU-TRACH-NHIEM.md): miễn trừ trách nhiệm (tiếng Việt, có tóm tắt tiếng Anh).
- [DIEU-KHOAN-BO-SUNG.md](DIEU-KHOAN-BO-SUNG.md): điều khoản bổ sung theo Điều 7 GPL-3 (bản sửa đổi phải ghi rõ, không dùng tên và thương hiệu HOLO, bồi hoàn).
- [SECURITY.md](SECURITY.md): cơ chế bảo mật và cách báo lỗ hổng (báo riêng, không mở issue công khai).

The additional terms under GPLv3 section 7 in `DIEU-KHOAN-BO-SUNG.md` apply to this program and all modified versions.
