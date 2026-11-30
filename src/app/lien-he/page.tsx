import LienHeView from "@/components/LienHeView";
import { getPages, getSiteInfo } from "@/lib/site-content";

// Trang Liên hệ (26/11/2026): nội dung sửa ở trang admin (Trang > Liên hệ, Thông tin website).
// Giao diện + 2 form nằm ở src/components/LienHeView.tsx (bản trước của file này lưu trong thư mục sao lưu).
export default async function LienHePage() {
  const [site, pages] = await Promise.all([getSiteInfo(), getPages()]);
  const p = pages["lien-he"] ?? {};
  return (
    <LienHeView
      c={{
        heroTitle: p.heroTitle || "LIÊN HỆ",
        heroText: p.heroText || "Liên hệ với Hi Friends để được tư vấn về mô hình nhượng quyền",
        introTitle: p.introTitle || "Hi Friends Nhượng Quyền",
        introText: p.introText || "Hi Friends đồng hành cùng bạn chinh phục thị trường game tiềm năng, cùng nhau kiến tạo thành công bền vững và bứt phá doanh thu.",
        address: site.address,
        phone: site.contactPhone,
        phoneDisplay: site.contactPhoneDisplay,
        email: site.email,
        website: site.website || "https://hifriends.vn",
      }}
    />
  );
}
