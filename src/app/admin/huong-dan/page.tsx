"use client";
// Hướng dẫn sử dụng trang quản trị (26/11/2026), viết ngắn gọn cho nhân viên mới.
import AdminShell, { Box } from "@/components/admin/AdminShell";

const SECTIONS: { title: string; href?: string; steps: string[] }[] = [
  {
    title: "Đăng nhập & tài khoản",
    steps: [
      "Nhân viên đăng nhập bằng email + mật khẩu do Quản trị tạo ở mục Nhân viên.",
      "Chủ sở hữu bỏ trống ô email, nhập mật khẩu chủ (ADMIN_PASSWORD) – luôn vào được kể cả khi quên tài khoản.",
      "Không thao tác 30 phút thì tự đăng xuất. Mỗi người chỉ thấy các mục thuộc quyền của mình.",
    ],
  },
  {
    title: "Viết / sửa bài viết",
    href: "/admin/bai-viet",
    steps: [
      "Bài viết → + Viết bài mới (hoặc bấm tên bài để sửa).",
      "Gõ nội dung ở khung trái, xem trước ở khung phải. Nút H2, H3, đậm, bảng, chèn ảnh tự chèn ký hiệu.",
      "Cột phải: chọn ngày đăng (ngày tương lai = hẹn giờ), chuyên mục Tin tức / Esport, nhãn, ảnh đại diện, mô tả SEO 120–160 ký tự.",
      "Bấm Đăng / Cập nhật. Trang /tin-tuc, /tin-tuc/esport, /esport đổi ngay. Đổi đường dẫn bài đã đăng thì web tự tạo chuyển hướng 301 từ link cũ.",
    ],
  },
  {
    title: "Ảnh",
    href: "/admin/thu-vien",
    steps: [
      "Thư viện hiện cả ảnh có sẵn của web (chỉ chọn dùng, không xoá được) và ảnh tải lên (xoá được).",
      "Kéo thả ảnh vào khung để tải lên; ảnh tự nén sang .webp, rộng tối đa 2400px.",
      "Bảng tin báo số ảnh nặng trên 1 MB để nén lại.",
    ],
  },
  {
    title: "Data khách (2 kho riêng)",
    href: "/admin/data-nhuong-quyen",
    steps: [
      "Data nhượng quyền: nhà đầu tư gửi form. Bấm tên → đổi trạng thái, gán người phụ trách, hẹn gọi lại, ghi chú.",
      "Data đặt chỗ: khách chơi game theo chi nhánh. Bấm Xác nhận / Đã đến / Không đến / Huỷ ngay trên dòng.",
      "Chỉ Chủ sở hữu và Quản trị được xuất Excel và tải bản sao lưu.",
    ],
  },
  {
    title: "Chi nhánh, Trang chủ, Trang",
    href: "/admin/chi-nhanh",
    steps: [
      "Chi nhánh: sửa địa chỉ, giờ mở cửa, link bản đồ, hotline riêng, khu chơi + giá giờ, combo, ảnh. Quản lý chi nhánh chỉ sửa chi nhánh của mình.",
      "Trang chủ: đổi ảnh banner (kèm link), bật/tắt và đổi thứ tự các khối.",
      "Trang: sửa chữ chính và SEO của Giới thiệu, Điểm khác biệt, Dự án, Đối tác, Liên hệ.",
      "Bấm Lưu thay đổi ở thanh dưới cùng. Web cập nhật trong vài giây.",
    ],
  },
  {
    title: "Menu, Thông báo, Chuyển hướng",
    href: "/admin/thong-bao",
    steps: [
      "Menu: sửa menu đầu trang và các cột chân trang, bỏ chọn “Hiện” để ẩn tạm.",
      "Thông báo: thanh trên cùng hoặc popup, đặt giờ bắt đầu / kết thúc (giờ Việt Nam), nhớ tick “Bật”.",
      "Chuyển hướng 301: thêm link cũ → link mới khi xoá hay đổi trang, để khách và Google không gặp trang 404.",
    ],
  },
  {
    title: "Thông tin website (Chủ sở hữu / Quản trị)",
    href: "/admin/thong-tin",
    steps: [
      "Hotline, email, địa chỉ, dòng bản quyền, tiêu đề + mô tả SEO mặc định, ảnh chia sẻ.",
      "Đo lường: dán mã GA4 (G-...) và Facebook Pixel ID.",
      "Báo tin Telegram: dán bot token (chỉ hiện dạng che), Chat ID nhóm Nhượng quyền và nhóm Đặt chỗ (có thể tách theo chi nhánh).",
    ],
  },
  {
    title: "Nhật ký & an toàn dữ liệu",
    href: "/admin/nhat-ky",
    steps: [
      "Nhật ký thao tác ghi lại mọi lần lưu, xoá, đăng nhập, xuất file kèm tên người làm.",
      "Khi chạy trên máy chủ riêng, dữ liệu nằm ở thư mục data/ và content/ của web: KHÔNG xoá 2 thư mục này khi cập nhật web, nên sao lưu định kỳ.",
      "Khi có Supabase (SUPABASE_URL, SUPABASE_SERVICE_KEY) web tự lưu lên Supabase – xem file HUONG-DAN-SUPABASE.md.",
    ],
  },
];

export default function AdminGuidePage() {
  return (
    <AdminShell active="guide" title="Hướng dẫn" subtitle="Các việc thường làm trên trang quản trị Hi Friends.">
      <div className="dash" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(380px, 1fr))" }}>
        {SECTIONS.map((s, i) => (
          <Box key={s.title} title={s.title} alt={i % 2 === 1}>
            <ol style={{ margin: 0, paddingLeft: 20, display: "grid", gap: 6 }}>
              {s.steps.map((t) => <li key={t}>{t}</li>)}
            </ol>
            {s.href && <p style={{ margin: "10px 0 0" }}><a href={s.href}>Mở mục này →</a></p>}
          </Box>
        ))}
      </div>
    </AdminShell>
  );
}
