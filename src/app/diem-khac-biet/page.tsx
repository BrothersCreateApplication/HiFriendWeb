import ScrollReveal from "@/components/ScrollReveal";
import { getPages } from "@/lib/site-content";
import { DIFFERENCES } from "@/data/page-defaults";

const differences = DIFFERENCES; // nội dung gốc ở src/data/page-defaults.ts

// 26/11/2026: tiêu đề, câu mô tả và chữ 6 thẻ sửa ở trang admin > Trang > Điểm khác biệt (biểu tượng giữ nguyên)
export default async function DiemKhacBietPage() {
  const page = (await getPages())["diem-khac-biet"] ?? {};
  const items = differences.map((d, i) => ({ ...d, title: page.items?.[i]?.title || d.title, desc: page.items?.[i]?.desc || d.desc }));
  return (
    <>
      {/* Hero */}
      <section className="w-full bg-white py-10 md:py-14 lg:py-16">
        <div className="max-w-7xl mx-auto px-5 md:px-8 lg:px-16">
          <div className="flex flex-col lg:flex-row gap-4 lg:gap-8 xl:gap-12">
            <div className="hidden lg:flex flex-col items-center flex-shrink-0 pt-5">
              <span className="label-small section-label-vertical">
                KHÁC BIỆT
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <span className="lg:hidden label-small block mb-3">KHÁC BIỆT</span>
              <ScrollReveal variant="scale" delay={120} duration={700}>
                <h1 className="font-druk text-black font-bold uppercase leading-[0.9]"
                  style={{ fontSize: "clamp(2rem, 4.5vw, 3.75rem)" }}>
                  {page.heroTitle || "ĐIỂM KHÁC BIỆT"}
                </h1>
              </ScrollReveal>
              <ScrollReveal variant="up" delay={300} duration={700}>
                <p className="font-suisse text-[17px] leading-[23.8px] text-black/60 mt-4 max-w-2xl">
                  {page.heroText || "Khám phá những yếu tố tạo nên sự khác biệt của mô hình nhượng quyền Hi Friends Gaming"}
                </p>
              </ScrollReveal>
            </div>
          </div>
        </div>
      </section>

      {/* Grid */}
      <ScrollReveal>
        <section className="w-full bg-white py-8 md:py-12 lg:py-16 border-t border-neutral-100">
          <div className="max-w-7xl mx-auto px-5 md:px-8 lg:px-16">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {items.map((item) => (
                <div key={item.title} className="group p-6 md:p-8 bg-neutral-50 hover:bg-black hover:text-white transition-all duration-500">
                  <div className="w-14 h-14 mb-5 flex items-center justify-center">
                    <img src={item.icon} alt="" className="w-full h-full object-contain group-hover:brightness-0 group-hover:invert transition-all duration-500" />
                  </div>
                  <h3 className="font-druk-wide text-[13px] md:text-[15px] font-medium uppercase tracking-[0.02em] leading-[1.2]">{item.title}</h3>
                  <p className="font-suisse text-[17px] leading-[23.8px] text-black/60 mt-3 group-hover:text-white/70 transition-colors duration-500">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* CTA */}
      <section className="w-full bg-white pb-12 md:pb-16 lg:pb-20">
        <div className="max-w-7xl mx-auto px-5 md:px-8 lg:px-16">
          <div className="bg-black p-8 md:p-12 lg:p-16 text-center">
            <h2 className="font-druk text-white font-bold uppercase leading-[0.9]"
              style={{ fontSize: "clamp(1.5rem, 3.5vw, 2.5rem)" }}>
              Trải nghiệm sự khác biệt
            </h2>
            <a href="/lien-he"
              className="font-druk-wide inline-block mt-6 bg-white text-black text-[16px] tracking-[0.15em] px-8 py-3 hover:bg-white/80 transition-all uppercase">
              LIÊN HỆ TƯ VẤN
            </a>
          </div>
        </div>
      </section>
    </>
  );
}

