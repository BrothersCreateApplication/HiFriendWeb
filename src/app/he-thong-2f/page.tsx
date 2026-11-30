import ScrollReveal from "@/components/ScrollReveal";
import BranchFeature from "@/components/BranchFeature";
import type { Store } from "@/data/stores";
import { getStores } from "@/lib/site-content";

// Bố cục mới (17/11/2026): 4 chi nhánh xếp dọc, mỗi chi nhánh theo bố cục chữ + ảnh của mẫu Fen gửi (BranchFeature).
// Các bản trước: page.tsx.bak-xoxuong (xổ xuống), page.tsx.bak-the (thẻ).

export const metadata = {
  title: "Hệ thống Hi Friends Gaming – 4 chi nhánh tại TP.HCM",
  description:
    "Địa chỉ, khu chơi đặc trưng và giá giờ của 4 chi nhánh Hi Friends Gaming: Song Hành, Hồng Lạc, Tô Hiệu, Tỉnh Lộ 10.",
};

const ORDER = ["song-hanh", "hong-lac", "to-hieu", "tinh-lo-10"];
export default async function HeThong2FPage() {
  // Thông tin chi nhánh sửa ở trang admin > Chi nhánh (26/11/2026). Chi nhánh mới thêm nằm sau 4 chi nhánh cũ.
  const all = await getStores();
  const branches = [...ORDER.map((slug) => all.find((s) => s.slug === slug)).filter((s): s is Store => !!s), ...all.filter((s) => !ORDER.includes(s.slug))];
  return (
    <>
      {/* Hero "Cyber" đã xoá theo yêu cầu (16/11/2026); giữ H1 ẩn cho SEO */}
      <h1 className="sr-only">Hệ thống Hi Friends Gaming – 4 chi nhánh tại TP.HCM</h1>

      {/* Dải ảnh nền + tiêu đề "Hệ thống Hi Friends" đã xoá theo yêu cầu (17/11/2026) */}
      <section className="max-w-6xl mx-auto px-5 md:px-8 pt-12 md:pt-16 pb-16 md:pb-24">
        {/* Ngăn cách các chi nhánh bằng đường kẻ mảnh + khoảng trống rộng hơn cho dễ nhìn, có cả đường kẻ sau chi nhánh cuối (18/11/2026) */}
        {/* 23/11/2026: mỗi chi nhánh nằm trong một khung xám nhạt như các mục ở trang chủ (bỏ đường kẻ ngăn cách) */}
        <div className="flex flex-col gap-6 md:gap-8">
          {branches.map((store, i) => (
            <div key={store.slug} className="bg-[#fafafa] p-6 md:p-10 lg:p-12">
              <ScrollReveal variant="up" duration={700}>
                <BranchFeature store={store} index={i} />
              </ScrollReveal>
            </div>
          ))}
        </div>
      </section>

      {/* Dãy băng hồng cuối trang đã xoá theo yêu cầu (18/11/2026) */}
    </>
  );
}
