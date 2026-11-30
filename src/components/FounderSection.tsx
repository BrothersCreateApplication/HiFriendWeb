import ScrollReveal from "./ScrollReveal";

export default function FounderSection() {
  return (
    <ScrollReveal>
      <section className="w-full bg-white py-12 md:py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-5 md:px-8 lg:px-16">
          <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 xl:gap-16">
            {/* Vertical label sidebar */}
            <div className="hidden lg:flex flex-col items-center flex-shrink-0 pt-5">
              <span className="label-small section-label-vertical">
                NGƯỜI SÁNG LẬP
              </span>
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <span className="lg:hidden label-small block mb-3">
                NGƯỜI SÁNG LẬP
              </span>
              <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 xl:gap-16">
                {/* Image */}
                <div className="w-full lg:w-[400px] xl:w-[471px] flex-shrink-0">
                  <ScrollReveal variant="scale" delay={120} duration={700}>
                    <div className="relative w-full overflow-hidden bg-neutral-100" style={{ paddingBottom: "100%" }}>
                      <img
                        src="https://hifriends.vn/wp-content/uploads/2026/01/Artboard-1.jpg"
                        alt="Founder"
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                    </div>
                  </ScrollReveal>
                </div>

                {/* Text */}
                <div className="flex-1">
                  <ScrollReveal variant="scale" delay={180} duration={700}>
                    <h2
                      className="font-druk text-black font-bold uppercase leading-[1.1]"
                      style={{ fontSize: "clamp(1.5rem, 3.5vw, 2.5rem)" }}
                    >
                      VỀ NHÀ SÁNG LẬP HI FRIENDS
                    </h2>
                  </ScrollReveal>
                  <ScrollReveal variant="up" delay={300} duration={700}>
                    <p className="font-suisse text-[13px] leading-[18.2px] text-black/60 mt-4 md:mt-5">
                      Với hơn 10 năm kinh nghiệm trong lĩnh vực giải trí và kinh doanh game, nhà sáng lập Hi Friends Gaming đã xây dựng thương hiệu từ niềm đam mê mãnh liệt với cộng đồng game thủ Việt Nam.
                    </p>
                    <p className="font-suisse text-[13px] leading-[18.2px] text-black/60 mt-3">
                      Từ một phòng máy nhỏ, Hi Friends đã phát triển thành hệ thống nhượng quyền game net bài bản, chuyên nghiệp, mang đến cơ hội đầu tư hấp dẫn và bền vững cho các đối tác trên toàn quốc.
                    </p>
                  </ScrollReveal>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </ScrollReveal>
  );
}
