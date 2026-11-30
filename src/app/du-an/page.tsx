import ScrollReveal from "@/components/ScrollReveal";
import { getPages, getStores } from "@/lib/site-content";

// Nội dung nhượng quyền tạm bỏ khỏi trang này, sẽ đưa sang trang riêng
// (bản cũ: _backup-2026-11-02/src/app/du-an/page.truoc-bo-nhuong-quyen.tsx.bak)
// Chi nhánh + tiêu đề sửa ở trang admin (Chi nhánh, Trang > Dự án) – 26/11/2026
export default async function DuAnPage() {
  const [stores, pages] = await Promise.all([getStores(), getPages()]);
  const page = pages["du-an"] ?? {};
  const projects = stores.map((store) => ({
  title: store.name,
  location: `Khai trương ${store.opened}`,
  desc: `${store.desc} Địa chỉ: ${store.address}.`,
  image: store.images[0]?.src ?? store.facade.src,
  specs: store.zones.map((zone) => zone.name),
}));
  return (
    <>
      {/* Hero */}
      <section className="w-full bg-white py-10 md:py-14 lg:py-16">
        <div className="max-w-7xl mx-auto px-5 md:px-8 lg:px-16">
          <div className="flex flex-col lg:flex-row gap-4 lg:gap-8 xl:gap-12">
            <div className="hidden lg:flex flex-col items-center flex-shrink-0 pt-5">
              <span className="label-small section-label-vertical">
                DỰ ÁN
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <span className="lg:hidden label-small block mb-3">DỰ ÁN</span>
              <ScrollReveal variant="scale" delay={120} duration={700}>
                <h1 className="font-druk text-black font-bold uppercase leading-[0.9]"
                  style={{ fontSize: "clamp(2rem, 4.5vw, 3.75rem)" }}>
                  {page.heroTitle || "DỰ ÁN TIÊU BIỂU"}
                </h1>
              </ScrollReveal>
              <ScrollReveal variant="up" delay={300} duration={700}>
                <p className="font-suisse text-[17px] leading-[23.8px] text-black/60 mt-4 max-w-2xl">
                  {page.heroText || "4 chi nhánh Hi Friends Gaming tại TP.HCM"}
                </p>
              </ScrollReveal>
            </div>
          </div>
        </div>
      </section>

      {/* Projects Grid */}
      <ScrollReveal>
        <section className="w-full bg-white py-8 md:py-12 lg:py-16 border-t border-neutral-100">
          <div className="max-w-7xl mx-auto px-5 md:px-8 lg:px-16">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
              {projects.map((project, i) => (
                <div key={project.title} className={`group bg-neutral-50 overflow-hidden ${i === 0 ? 'md:col-span-2' : ''}`}>
                  <div className={`grid grid-cols-1 ${i === 0 ? 'md:grid-cols-2' : 'md:grid-cols-1'} h-full`}>
                    <div className={`relative ${i === 0 ? 'h-[250px] md:h-full' : 'h-[200px]'} min-h-[220px] overflow-hidden`}>
                      <div
                        className="absolute inset-0 bg-cover bg-center transition-all duration-500 group-hover:scale-105"
                        style={{ backgroundImage: `url(${project.image})` }}
                      />
                      <div className="absolute top-3 left-3 bg-white text-black font-druk-wide text-[12px] tracking-[0.1em] px-2.5 py-1 uppercase">
                        {project.location}
                      </div>
                    </div>
                    <div className="p-6 md:p-8 flex flex-col justify-center">
                      <h2 className="font-druk-wide text-[15px] md:text-[18px] text-black font-medium uppercase leading-[1.2] tracking-[0.02em]">
                        {project.title}
                      </h2>
                      <p className="font-suisse text-[17px] leading-[23.8px] text-black/60 mt-3">
                        {project.desc}
                      </p>
                      <div className="flex flex-wrap gap-2 mt-4">
                        {project.specs.map((spec) => (
                          <span key={spec} className="font-druk-wide text-[10px] tracking-[0.1em] bg-black text-white px-2.5 py-1 uppercase">
                            {spec}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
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
              Hẹn gặp bạn tại Hi Friends
            </h2>
            <p className="font-suisse text-[17px] leading-[23.8px] text-white/60 mt-3 max-w-xl mx-auto">
              Xem địa chỉ, cấu hình, giá giờ và tiện ích của từng chi nhánh
            </p>
            <a href="/he-thong-2f"
              className="font-druk-wide inline-block mt-6 bg-white text-black text-[16px] tracking-[0.15em] px-8 py-3 hover:bg-white/80 transition-all uppercase">
              XEM HỆ THỐNG CHI NHÁNH
            </a>
          </div>
        </div>
      </section>
    </>
  );
}

