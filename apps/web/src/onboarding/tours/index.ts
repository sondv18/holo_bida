// SPDX-License-Identifier: GPL-3.0-or-later
// Nội dung các tour của HOLO Bida. Chỉ là dữ liệu: câu tiếng Việt gốc (dịch ở ../i18n.ts) + tên data-tour.
// Thêm tour mới: viết một TourDef, thêm vào TOURS, gắn data-tour="..." vào JSX của màn tương ứng,
// thêm bản dịch tiếng Anh vào ../i18n.en.ts. onboarding.test.ts tự kiểm tra selector có trong mã nguồn.
// Quyền (perms) lấy theo menu ở components/Layout.tsx và MATRIX ở packages/shared/src/roles.ts.
// Màn Phiên chơi / Thanh toán có mã phiên trong đường dẫn: tour dùng /session và /pay (../PickSession.tsx mở phiên đang có).
import type { ChecklistItemDef, JourneyDef, TourDef } from '../types.ts';

const HELP_STEP = {
  target: 'onb-help',
  title: 'Cần trợ giúp?',
  body: 'Nút ❓ ở góc màn hình mở hướng dẫn từ màn đang xem đến hết, hoặc chỉ màn đó. Trang Hướng dẫn trong menu cho xem lại toàn bộ hoặc tiếp tục từ chỗ dừng.',
  side: 'left',
} as const;

const welcome: TourDef = {
  id: 'welcome',
  title: 'Chào mừng đến HOLO Bida',
  screen: 'Tổng quan',
  summary: 'Làm quen menu, ngôn ngữ và danh sách việc cần làm.',
  routes: ['/dashboard'],
  perms: ['report.view'],
  steps: [
    {
      // Neo vào tiêu đề màn Tổng quan (trang tải lười): hướng dẫn chờ màn vẽ xong rồi mới dò các bước có điều kiện,
      // bấm ❓ ngay khi vừa mở trang không bỏ nhầm bước "Tình hình trong ngày"
      target: 'dash-head',
      route: '/dashboard',
      side: 'bottom',
      title: 'Chào mừng đến HOLO Bida',
      body: 'Hướng dẫn sẽ đi lần lượt qua các màn chính của quán: cài đặt, bàn và bảng giá giờ, thực đơn, mở bàn tính giờ, thanh toán, ca thu ngân và báo cáo. Bấm "Tiếp" để xem, "Bỏ qua" để dừng; mở lại và tiếp tục bất cứ lúc nào ở mục Hướng dẫn.',
    },
    {
      target: ['nav-main', 'nav-mobile-menu'],
      title: 'Menu chính',
      body: 'Sơ đồ bàn, quầy pha chế, ca thu ngân, thực đơn, bàn và bảng giá... Mỗi nhân viên chỉ thấy các màn mà vai trò được phép dùng.',
      side: 'right',
    },
    {
      target: 'lang-switch',
      optional: true,
      title: 'Tiếng Việt / English',
      body: 'Đổi ngôn ngữ giao diện ngay tại đây. Lưu riêng trên từng máy.',
      side: 'top',
    },
    {
      target: 'onb-checklist',
      route: '/dashboard',
      optional: true,
      title: 'Việc cần làm để bắt đầu',
      body: 'Danh sách 6 việc tự đánh dấu khi bạn làm xong (tính từ dữ liệu của quán). Bấm một việc để được hướng dẫn từng bước.',
      side: 'bottom',
    },
    {
      target: 'dash-stats',
      optional: true,
      title: 'Tình hình trong ngày',
      body: 'Doanh thu hôm nay (tiền giờ và tiền đồ), số bàn đang chơi, lượt chơi, món đang chờ quầy. Tự cập nhật.',
      side: 'bottom',
    },
    HELP_STEP,
  ],
};

/** Chào mừng cho thu ngân / phục vụ: không có màn Tổng quan, bắt đầu ở Sơ đồ bàn. */
const welcomeStaff: TourDef = {
  id: 'welcome-staff',
  title: 'Chào mừng đến HOLO Bida',
  screen: 'Bắt đầu',
  summary: 'Làm quen menu và ngôn ngữ.',
  routes: ['/map'],
  roles: ['cashier', 'waiter'],
  perms: ['table.view'],
  steps: [
    {
      route: '/map',
      title: 'Chào mừng đến HOLO Bida',
      body: 'Hướng dẫn sẽ đi qua các màn bạn dùng hằng ngày: sơ đồ bàn, mở bàn tính giờ, gọi đồ và (với thu ngân) thanh toán, ca thu ngân. Bấm "Tiếp" để xem, "Bỏ qua" để dừng.',
    },
    {
      target: ['nav-main', 'nav-mobile-menu'],
      title: 'Menu chính',
      body: 'Bạn chỉ thấy các màn mà vai trò được phép dùng.',
      side: 'right',
    },
    {
      target: 'lang-switch',
      optional: true,
      title: 'Tiếng Việt / English',
      body: 'Đổi ngôn ngữ giao diện ngay tại đây. Lưu riêng trên từng máy.',
      side: 'top',
    },
    HELP_STEP,
  ],
};

/** Chào mừng cho quầy pha chế: chỉ có màn Quầy. */
const welcomeBar: TourDef = {
  id: 'welcome-bar',
  title: 'Chào mừng đến HOLO Bida',
  screen: 'Bắt đầu',
  summary: 'Làm quen menu và ngôn ngữ.',
  routes: ['/kitchen'],
  roles: ['bar'],
  perms: ['bar.view'],
  steps: [
    {
      route: '/kitchen',
      title: 'Chào mừng đến HOLO Bida',
      body: 'Đồ khách gọi ở bàn hiện ngay trên màn Quầy pha chế. Làm xong bấm "Xong" để phục vụ mang ra.',
    },
    {
      target: ['nav-main', 'nav-mobile-menu'],
      title: 'Menu chính',
      body: 'Bạn chỉ thấy các màn mà vai trò được phép dùng.',
      side: 'right',
    },
    {
      target: 'lang-switch',
      optional: true,
      title: 'Tiếng Việt / English',
      body: 'Đổi ngôn ngữ giao diện ngay tại đây. Lưu riêng trên từng máy.',
      side: 'top',
    },
  ],
};

const shop: TourDef = {
  id: 'shop',
  title: 'Cài đặt quán',
  screen: 'Cài đặt quán',
  summary: 'Tên, địa chỉ, số điện thoại, tài khoản nhận chuyển khoản, giờ mở cửa, in hóa đơn.',
  routes: ['/settings'],
  perms: ['settings.manage'],
  steps: [
    {
      target: 'settings-shop',
      route: '/settings',
      title: 'Thông tin quán',
      body: 'Điền tên quán, địa chỉ, số điện thoại. Các thông tin này hiện trên giao diện và in trên hóa đơn.',
      side: 'bottom',
    },
    {
      target: 'settings-bank',
      optional: true,
      title: 'Tài khoản nhận chuyển khoản',
      body: 'Mã ngân hàng (BIN theo chuẩn VietQR), số tài khoản và tên chủ tài khoản nhận chuyển khoản của quán.',
      side: 'top',
    },
    {
      target: 'settings-ops',
      optional: true,
      title: 'Vận hành',
      body: 'Giờ mở cửa, đóng cửa (dùng tính công suất bàn, qua đêm được) và có bắt buộc mở ca thu ngân trước khi thu cọc / thanh toán không.',
      side: 'top',
    },
    {
      target: 'settings-print',
      optional: true,
      title: 'In hóa đơn',
      body: 'Khổ giấy 58 hoặc 80 mm, tự in sau khi thanh toán, lời cảm ơn cuối hóa đơn.',
      side: 'top',
    },
    {
      target: 'settings-save',
      title: 'Lưu thay đổi',
      body: 'Bấm "Lưu thay đổi" sau khi sửa. Việc này trong danh sách tự đánh dấu xong khi đã có số điện thoại hoặc địa chỉ.',
      side: 'bottom',
    },
  ],
};

const venue: TourDef = {
  id: 'venue',
  title: 'Bàn và bảng giá giờ',
  screen: 'Bàn & bảng giá',
  summary: 'Khu vực, bảng giá giờ (giờ thường, cao điểm), loại bàn và danh sách bàn.',
  routes: ['/venue'],
  perms: ['venue.manage'],
  steps: [
    {
      target: 'venue-tabs',
      route: '/venue',
      title: 'Bốn bước khai báo',
      body: 'Làm theo thứ tự: Khu vực (tầng 1, phòng VIP) → Bảng giá giờ (giờ thường, khung cao điểm theo giờ và theo thứ, làm tròn, tối thiểu, miễn phí mở nhầm, chính sách tạm dừng) → Loại bàn (lỗ, phăng, snooker; mỗi loại dùng một bảng giá) → Bàn.',
      side: 'bottom',
    },
    {
      target: 'venue-tables',
      title: 'Danh sách bàn',
      body: 'Thêm bàn, chọn khu vực và loại bàn. Bàn hỏng thì bấm "Khóa" để không ai mở được. Chưa muốn tự khai báo: vào Cài đặt > Dữ liệu & sao lưu > Tạo dữ liệu mẫu.',
      side: 'top',
    },
  ],
};

const menu: TourDef = {
  id: 'menu',
  title: 'Thực đơn và đồ cho thuê',
  screen: 'Thực đơn',
  summary: 'Đồ uống, đồ ăn, thuê cơ và dụng cụ: nhóm món, giá, quầy làm.',
  routes: ['/menu'],
  perms: ['menu.manage'],
  steps: [
    {
      target: 'menu-tabs',
      route: '/menu',
      title: 'Món và nhóm món',
      body: 'Tạo nhóm trước (Đồ uống, Đồ ăn, Thuê dụng cụ), rồi thêm món vào từng nhóm.',
      side: 'bottom',
    },
    {
      target: 'menu-add',
      title: 'Thêm món',
      body: 'Nhập tên, giá, đơn vị. Chọn loại "Thuê dụng cụ" cho cơ, găng tay: báo cáo tách riêng tiền thuê. Món hết thì tắt "Đang bán" thay vì xóa.',
      side: 'left',
    },
    {
      target: 'menu-items',
      optional: true,
      title: 'Danh sách món',
      body: 'Bấm "Sửa" để đổi giá, thêm lựa chọn (ít đá, thêm trứng...). Giá mới chỉ áp dụng cho lần gọi sau, hóa đơn cũ giữ nguyên.',
      side: 'top',
    },
  ],
};

const tables: TourDef = {
  id: 'map',
  title: 'Sơ đồ bàn và mở bàn',
  screen: 'Sơ đồ bàn',
  summary: 'Trạng thái từng bàn, đồng hồ chạy từng giây, mở bàn tính giờ.',
  routes: ['/map'],
  perms: ['table.view'],
  steps: [
    {
      target: 'map-legend',
      route: '/map',
      title: 'Màu theo trạng thái',
      body: 'Trống, đang chơi, tạm dừng, chờ thanh toán, chờ dọn, tạm khóa: mỗi trạng thái một màu. Đồng hồ và tiền tạm tính chạy từng giây, theo giờ máy chủ nên mọi máy giống nhau.',
      side: 'bottom',
    },
    {
      target: 'map-areas',
      optional: true,
      title: 'Lọc theo khu vực',
      body: 'Quán có nhiều tầng / phòng thì chọn khu vực để xem gọn hơn.',
      side: 'bottom',
    },
    {
      // 'map-tables': khung sơ đồ (có từ lúc đang tải) khi chưa có bàn nào
      target: ['map-free', 'map-busy', 'map-table', 'map-tables'],
      optional: true,
      title: 'Mở bàn',
      body: 'Bấm bàn trống: chọn số khách, hội viên (nếu có) rồi bắt đầu tính giờ. Bấm bàn đang chơi để gọi đồ, đổi bàn, thanh toán. Hai máy cùng mở một bàn: phần mềm chỉ nhận một.',
      side: 'bottom',
    },
  ],
};

const session: TourDef = {
  id: 'session',
  title: 'Tính giờ và gọi đồ',
  screen: 'Phiên chơi',
  summary: 'Đồng hồ, tạm dừng, dừng giờ, đổi bàn, chỉnh giờ, gọi đồ và thuê cơ.',
  routes: ['/session'],
  perms: ['table.view'],
  steps: [
    {
      target: 'pick-empty',
      route: '/session',
      optional: true,
      title: 'Chưa có bàn nào đang chơi',
      body: 'Màn này mở khi bạn bấm vào một bàn đang chơi. Mở một bàn ở Sơ đồ bàn rồi bấm ❓ tại đó để xem phần này.',
    },
    {
      target: 'session-clock',
      optional: true,
      title: 'Đồng hồ và tiền giờ',
      body: 'Thời gian chơi, tiền giờ tạm tính và các đoạn giá (giờ thường, cao điểm, qua nửa đêm, đổi bàn đều tách riêng). Tạm dừng theo chính sách bảng giá; "Dừng giờ" khi khách nghỉ, "Chơi tiếp" nếu chơi thêm.',
      side: 'bottom',
    },
    {
      target: 'session-actions',
      optional: true,
      title: 'Đổi bàn, chỉnh giờ, hội viên, cọc',
      body: 'Đổi bàn giữa chừng (mỗi bàn tính theo giá của bàn đó), chỉnh giờ (cần quyền và lý do, ghi nhật ký), gắn hội viên để tự giảm giá, thu cọc.',
      side: 'bottom',
    },
    {
      target: 'session-menu',
      optional: true,
      title: 'Gọi đồ, thuê cơ',
      body: 'Bấm món để thêm vào đợt gọi, rồi "Gửi quầy": món hiện ngay trên màn Quầy pha chế.',
      side: 'top',
    },
    {
      target: 'session-items',
      optional: true,
      title: 'Đồ đã gọi',
      body: 'Theo dõi món chờ quầy, đã làm, đã ra. Hủy món phải ghi lý do.',
      side: 'left',
    },
  ],
};

const kitchen: TourDef = {
  id: 'kitchen',
  title: 'Quầy pha chế',
  screen: 'Quầy pha chế',
  summary: 'Món khách gọi theo món hoặc theo bàn, đánh dấu làm xong.',
  routes: ['/kitchen'],
  perms: ['bar.view'],
  steps: [
    {
      target: 'kitchen-tabs',
      route: '/kitchen',
      title: 'Theo món hoặc theo bàn',
      body: '"Theo món" gộp cùng một món của nhiều bàn để làm một lượt; "Theo bàn" xem từng bàn gọi gì.',
      side: 'bottom',
    },
    {
      title: 'Làm xong thì bấm',
      body: '"Ra 1" khi xong từng suất, "Xong" hoặc "Ra hết" khi xong cả. Phục vụ thấy món cần mang ra ở màn Ra đồ.',
    },
  ],
};

const payment: TourDef = {
  id: 'payment',
  title: 'Thanh toán',
  screen: 'Thanh toán',
  summary: 'Tiền giờ từng đoạn giá, tiền đồ, ưu đãi, giảm giá có lý do, chia tiền nhóm, in hóa đơn.',
  routes: ['/pay'],
  perms: ['payment.process'],
  steps: [
    {
      target: 'pick-empty',
      route: '/pay',
      optional: true,
      title: 'Chưa có bàn nào đang chơi',
      body: 'Thanh toán mở từ phiên chơi, nút "Thanh toán". Mở một bàn ở Sơ đồ bàn rồi bấm ❓ ở màn Thanh toán để xem phần này.',
    },
    {
      target: 'pay-time',
      optional: true,
      title: 'Tiền giờ',
      body: 'Mỗi đoạn giá một dòng: thời gian tính × giá giờ. Làm tròn, thời gian tối thiểu, miễn phí mở nhầm áp dụng theo bảng giá.',
      side: 'bottom',
    },
    {
      target: 'pay-collect',
      optional: true,
      title: 'Ưu đãi, giảm giá, cọc',
      body: 'Ưu đãi hội viên tự trừ. Giảm giá phải ghi lý do. Tiền cọc tự trừ vào số còn phải thu.',
      side: 'top',
    },
    {
      target: 'pay-split',
      optional: true,
      title: 'Chia tiền nhóm',
      body: 'Chia đều cho 2–4 người hoặc mỗi người một khoản; tiền mặt, chuyển khoản, thẻ.',
      side: 'top',
    },
    {
      target: 'pay-confirm',
      optional: true,
      title: 'Xác nhận thu tiền',
      body: 'Đồng hồ còn chạy thì tự dừng và tính lại theo giờ máy chủ. Hóa đơn đã chốt không sửa được, chỉ điều chỉnh có lý do ở màn Hóa đơn. In hóa đơn ngay sau đó.',
      side: 'top',
    },
  ],
};

const shifts: TourDef = {
  id: 'shifts',
  title: 'Ca thu ngân',
  screen: 'Ca thu ngân',
  summary: 'Mở ca với tiền đầu ca, đóng ca và đối soát tiền mặt.',
  routes: ['/shifts'],
  perms: ['shift.own'],
  steps: [
    {
      target: 'shifts-mine',
      route: '/shifts',
      title: 'Ca của tôi',
      body: 'Đầu giờ nhập tiền mặt đầu ca rồi "Mở ca" (quán bật bắt buộc mở ca thì phải có ca mới thu tiền được). Cuối giờ "Đóng ca & đối soát": đếm tiền mặt, phần mềm so với số phải có.',
      side: 'bottom',
    },
    {
      target: 'shifts-history',
      title: 'Lịch sử ca',
      body: 'Từng ca: thu theo hình thức, tiền mặt phải có, đếm được, chênh lệch. Quản lý xem và đóng ca của mọi thu ngân.',
      side: 'top',
    },
  ],
};

const reports: TourDef = {
  id: 'reports',
  title: 'Báo cáo',
  screen: 'Báo cáo',
  summary: 'Doanh thu giờ / đồ / thuê dụng cụ, công suất bàn, giờ chơi theo khung giờ, xuất Excel.',
  routes: ['/reports'],
  perms: ['report.view'],
  steps: [
    {
      target: 'reports-filter',
      route: '/reports',
      title: 'Chọn ngày và xuất Excel',
      body: 'Chọn khoảng ngày; bấm "Xuất Excel" để lưu trữ hoặc gửi kế toán.',
      side: 'bottom',
    },
    {
      target: 'reports-stats',
      optional: true,
      title: 'Số liệu chính',
      body: 'Tổng thu, tiền giờ, đồ ăn uống và thuê dụng cụ, giảm giá và ưu đãi.',
      side: 'bottom',
    },
    {
      target: 'reports-util',
      optional: true,
      title: 'Công suất bàn',
      body: 'Bàn nào chơi nhiều, bàn nào ít; bên cạnh là giờ chơi theo khung giờ trong ngày, doanh thu theo ngày, món bán chạy và các ca thu ngân.',
      side: 'top',
    },
  ],
};

const serving: TourDef = {
  id: 'serving',
  title: 'Ra đồ',
  screen: 'Ra đồ',
  summary: 'Món quầy đã làm xong, chờ mang ra bàn.',
  routes: ['/serving'],
  perms: ['serve.confirm'],
  steps: [
    {
      target: 'serving-list',
      route: '/serving',
      title: 'Món chờ mang ra',
      body: 'Quầy làm xong món nào thì món đó hiện ở đây, kèm tên bàn, số lượng, lựa chọn và ghi chú. Mang ra bàn rồi bấm "Đã mang ra". Danh sách tự cập nhật.',
      side: 'bottom',
    },
  ],
};

const invoices: TourDef = {
  id: 'invoices',
  title: 'Hóa đơn',
  screen: 'Hóa đơn',
  summary: 'Tìm hóa đơn, xem lại, lập chứng từ điều chỉnh có lý do.',
  routes: ['/invoices'],
  perms: ['payment.process'],
  steps: [
    {
      target: 'invoices-filter',
      route: '/invoices',
      title: 'Tìm hóa đơn',
      body: 'Tìm theo mã, bàn hoặc hội viên; lọc theo khoảng ngày và loại (bán / điều chỉnh).',
      side: 'bottom',
    },
    {
      target: 'invoices-list',
      title: 'Xem và điều chỉnh',
      body: 'Bấm "Xem" để xem lại hoặc in hóa đơn. Hóa đơn đã chốt không sửa được: người có quyền bấm "Điều chỉnh" để lập chứng từ liên kết (số âm là hoàn tiền, số dương là thu thêm), bắt buộc ghi lý do.',
      side: 'top',
    },
  ],
};

const members: TourDef = {
  id: 'members',
  title: 'Hội viên',
  summary: 'Thẻ hội viên với ưu đãi % tiền giờ và % tiền đồ.',
  routes: ['/members'],
  perms: ['member.manage'],
  steps: [
    {
      target: 'members-add',
      route: '/members',
      title: 'Thêm hội viên',
      body: 'Nhập tên, số điện thoại, mã thẻ và mức giảm tiền giờ, tiền đồ (%). Hội viên ngừng thì bỏ "Đang hoạt động" thay vì xóa.',
      side: 'bottom',
    },
    {
      target: 'members-list',
      title: 'Danh sách hội viên',
      body: 'Tìm theo tên, số điện thoại, mã. Gắn hội viên vào phiên chơi (lúc mở bàn hoặc ở màn Phiên chơi) thì ưu đãi tự trừ khi thanh toán.',
      side: 'top',
    },
  ],
};

const users: TourDef = {
  id: 'users',
  title: 'Nhân viên',
  summary: 'Tài khoản nhân viên và vai trò.',
  routes: ['/users'],
  perms: ['users.manage'],
  steps: [
    {
      target: 'users-add',
      route: '/users',
      title: 'Thêm tài khoản',
      body: 'Mỗi nhân viên một tài khoản riêng. Vai trò quyết định màn được dùng: quản lý, thu ngân, phục vụ, quầy pha chế.',
      side: 'bottom',
    },
    {
      target: 'users-list',
      optional: true,
      title: 'Sửa, khóa tài khoản',
      body: 'Bấm "Sửa" để đổi vai trò, đặt lại mật khẩu. Nhân viên nghỉ thì bỏ "Đang hoạt động" để khóa, lịch sử thao tác vẫn giữ.',
      side: 'top',
    },
  ],
};

const audit: TourDef = {
  id: 'audit',
  title: 'Nhật ký thao tác',
  summary: 'Ai làm gì, lúc nào: chỉnh giờ, đổi bàn, hủy món, thanh toán, điều chỉnh hóa đơn, đổi bảng giá...',
  routes: ['/audit'],
  perms: ['audit.view'],
  steps: [
    {
      target: 'audit-filter',
      route: '/audit',
      title: 'Lọc thao tác',
      body: 'Chọn loại thao tác, gõ từ khóa hoặc tên người làm, chọn khoảng ngày.',
      side: 'bottom',
    },
    {
      target: 'audit-list',
      title: 'Danh sách thao tác',
      body: 'Mỗi dòng: thời điểm, người làm, thao tác và chi tiết. Dùng để đối chiếu khi có chênh lệch tiền hoặc giờ.',
      side: 'top',
    },
  ],
};

export const TOURS: TourDef[] = [welcome, welcomeStaff, welcomeBar, shop, venue, menu, tables, session, kitchen, serving, payment, invoices, shifts, reports, members, users, audit];

/**
 * Hành trình đầy đủ theo thứ tự nghiệp vụ quán bida: cài đặt quán → bàn & bảng giá giờ → thực đơn / đồ cho thuê
 * → sơ đồ bàn, mở bàn → phiên chơi (tính giờ, gọi đồ) → quầy pha chế → thanh toán → ca thu ngân → báo cáo.
 * Màn người dùng không có quyền thì tự bỏ qua (thu ngân: Bắt đầu → Sơ đồ bàn → Phiên chơi → Thanh toán → Ca thu ngân).
 */
export const FULL_JOURNEY: JourneyDef = {
  id: 'journey-full',
  title: 'Hướng dẫn đầy đủ',
  summary: 'Đi lần lượt qua các màn chính, từ cài đặt quán, bàn và bảng giá giờ, thực đơn tới mở bàn tính giờ, gọi đồ, ra đồ, thanh toán, hóa đơn và báo cáo.',
  tourIds: ['welcome', 'welcome-staff', 'welcome-bar', 'shop', 'venue', 'menu', 'map', 'session', 'kitchen', 'serving', 'payment', 'invoices', 'shifts', 'reports'],
  autoStartRoles: ['owner'],
};
export const JOURNEYS: JourneyDef[] = [FULL_JOURNEY];

/** Checklist người mới (chỉ hiện cho chủ quán, xem CHECKLIST_PERM). Tính từ dữ liệu thật (facts.ts), trừ việc xem báo cáo. */
export const CHECKLIST: ChecklistItemDef[] = [
  { id: 'shop-info', title: 'Điền thông tin quán', tourId: 'shop', fact: 'shopInfo' },
  { id: 'tables', title: 'Khai báo bàn và bảng giá giờ', tourId: 'venue', fact: 'hasTables' },
  { id: 'menu', title: 'Thêm đồ uống, đồ cho thuê', tourId: 'menu', fact: 'hasMenu' },
  { id: 'first-session', title: 'Mở bàn tính giờ đầu tiên', tourId: 'map', fact: 'hasSession' },
  { id: 'first-payment', title: 'Thanh toán bàn đầu tiên', tourId: 'payment', fact: 'hasInvoice' },
  { id: 'reports', title: 'Xem báo cáo', tourId: 'reports', events: ['visit:/reports'] },
];

/** Quyền cần có để thấy checklist người mới (chủ quán). */
export const CHECKLIST_PERM = 'settings.manage';
