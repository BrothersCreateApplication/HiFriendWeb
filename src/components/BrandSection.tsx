import ScrollReveal from "./ScrollReveal";

export default function BrandSection() {
  return (
    <ScrollReveal>
      <section className="w-full bg-neutral-50 py-12 md:py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-5 md:px-8 lg:px-16">
          <div className="flex flex-col lg:flex-row gap-4 lg:gap-8 xl:gap-12 mb-8 md:mb-12">
            {/* Vertical label sidebar */}
            <div className="hidden lg:flex flex-col items-center flex-shrink-0 pt-5">
              <span className="label-small section-label-vertical">
                THƯƠNG HIỆU
              </span>
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <span className="lg:hidden label-small block mb-3">
                THƯƠNG HIỆU
              </span>
              <ScrollReveal variant="scale" delay={120} duration={700}>
                <h2
                  className="font-druk text-black font-bold uppercase leading-[1.15]"
                  style={{ fontSize: "clamp(1.5rem, 3.5vw, 3rem)" }}
                >
                  HI FRIENDS – NƠI HỘI TỤ CỦA CỘNG ĐỒNG GAME THỦ VIỆT NAM
                </h2>
              </ScrollReveal>
              <ScrollReveal variant="up" delay={250} duration={700}>
                <p className="font-suisse text-[13px] leading-[18.2px] text-black/60 mt-4 max-w-3xl">
                  Chúng tôi tạo ra không gian giải trí đỉnh cao, nơi game thủ thỏa sức thể hiện bản lĩnh, kết nối cộng đồng và tận hưởng những giây phút chiến game đáng nhớ.
                </p>
              </ScrollReveal>
            </div>
          </div>

          {/* Full-width image */}
          <ScrollReveal variant="scale" delay={200} duration={700}>
            <div className="relative w-full overflow-hidden bg-neutral-200" style={{ paddingBottom: "45%" }}>
              <img
                src="https://hifriends.vn/wp-content/uploads/2026/01/NVA05965.jpg"
                alt="Hi Friends Gaming"
                className="absolute inset-0 w-full h-full object-cover"
              />
            </div>
          </ScrollReveal>
        </div>
      </section>
    </ScrollReveal>
  );
}
