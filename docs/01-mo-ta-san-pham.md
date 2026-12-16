# 01 · Mô tả sản phẩm — HOLO Bida

**HOLO Bida** — phần mềm quản lý quán bida: khai báo khu vực, loại bàn, bảng giá giờ (thường / cao
điểm), mở bàn và tính giờ theo đồng hồ máy chủ, tạm dừng theo chính sách, đổi bàn giữ lịch sử từng
đoạn giá, gọi đồ uống / đồ ăn / thuê cơ, thu cọc, ưu đãi hội viên, chia tiền nhóm, thanh toán, dọn bàn,
ca thu ngân và báo cáo công suất bàn, giờ chơi, doanh thu.

Thuộc bộ sản phẩm HOLO (dựng từ khuôn HOLO Eat): chạy **offline trên một máy Windows** hoặc **trên VPS**
(nhiều máy / điện thoại qua mạng), giao diện Việt / Anh, sáng / tối, mã nguồn mở GPL-3.0-or-later.

HOLO Bida còn là **khuôn của nhóm tính giờ** (Karaoke, Gaming, Sport, Parking…): lõi phiên tính giờ
(`packages/shared/src/timing.ts` + `apps/server/src/app/play.ts`) không phụ thuộc chữ "bàn bida" — đổi
"bàn" thành phòng / máy / sân / chỗ là dùng lại được.

## Khác biệt cốt lõi so với quán ăn (HOLO Eat)
| Nghiệp vụ | Quán ăn | Quán bida |
|---|---|---|
| Tiền chính | Món ăn | **Tiền giờ** theo bảng giá + đồ uống, thuê cơ |
| Giá | Theo món | **Theo khung giờ / thứ trong tuần**, làm tròn, tối thiểu |
| Đồng hồ | Không | **Chạy theo giờ máy chủ**, khôi phục sau mất kết nối |
| Đổi bàn | Chuyển đơn | **Mỗi bàn một đoạn giá riêng**, giữ lịch sử |
| Tạm dừng | Không | Theo chính sách bảng giá (không / tự do / có hạn mức) |
| Chỉnh giờ | Không | Cần quyền + lý do, lưu nhật ký |
| Màn chế biến | Bếp | **Quầy** (pha chế, mang đồ ra bàn) |

## Lõi nghiệp vụ
1. **Phiên chơi** (`dining_sessions`) — một lượt khách từ lúc mở bàn đến lúc thanh toán. Gồm các **đoạn
   chơi** (`play_segments`: một bàn, một bảng giá chốt lúc bắt đầu đoạn), các lần **tạm dừng** và các
   lần **chỉnh giờ**. Đồng hồ suy ra từ mốc thời gian lưu trong cơ sở dữ liệu nên máy chủ khởi động lại
   hay mất mạng cũng không mất giờ.
2. **Bảng giá giờ** — giá giờ thường + các khung giờ có giá riêng (theo thứ trong tuần), làm tròn
   lên / gần nhất / xuống theo bội số phút, thời gian tối thiểu, miễn phí khi mở nhầm, làm tròn tiền,
   chính sách tạm dừng.
3. **Gọi đồ & quầy** — đồ uống, đồ ăn, **đồ cho thuê** (cơ, găng); món cần pha chế gửi xuống quầy theo
   đợt, theo dõi số lượng theo trạng thái (đặt / làm xong / đã mang ra / hủy).
4. **Tiền** — cọc, thanh toán nhiều hình thức, chia tiền nhóm, ưu đãi hội viên, giảm giá có lý do, hóa
   đơn chốt bất biến, chứng từ điều chỉnh liên kết, ca thu ngân và đối soát tiền mặt cuối ca.

## Quy trình
Mở bàn (chọn hội viên nếu có) → đồng hồ chạy → *gọi đồ / thuê cơ / tạm dừng / đổi bàn / thu cọc* →
dừng giờ (hoặc thanh toán tự dừng) → thanh toán (chia người trả) → bàn **Chờ dọn** → xác nhận dọn → Trống.

## Trạng thái bàn
Trống · Đang chơi · Tạm dừng · Đã dừng giờ (chờ thanh toán) · Chờ dọn · Tạm khóa.

## Phạm vi theo giai đoạn
- **Bản 0.1 (đã làm):** khu vực, loại bàn, bảng giá giờ, sơ đồ bàn với đồng hồ, mở / tạm dừng / dừng /
  chơi tiếp / đổi bàn / chỉnh giờ, gọi đồ + thuê cơ + quầy, cọc, hội viên, thanh toán & chia tiền,
  chứng từ điều chỉnh, ca thu ngân, báo cáo + Excel, nhật ký thao tác, sao lưu, dữ liệu mẫu.
- **Giai đoạn 2:** in hóa đơn khổ 58/80 mm, đặt bàn trước, gói giờ trả trước / thẻ giờ, tích điểm hội
  viên, kho đồ uống & giá vốn, hẹn giờ báo hết giờ, giải đấu.
- **Giai đoạn 3:** nhiều chi nhánh (phân quyền theo chi nhánh), điều khiển đèn bàn qua relay / IoT,
  khách tự xem giờ bằng QR tại bàn.

Chi tiết đặc tả ở [02-dac-ta.md](02-dac-ta.md); kế hoạch & màn hình ở [03-ke-hoach.md](03-ke-hoach.md).
