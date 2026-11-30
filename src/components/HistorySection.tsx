import ScrollReveal from "./ScrollReveal";

const projects = [
  {
    title: "Hi Friends Gaming Song Hành",
    desc: "Bạn tìm quán net cấu hình cao, không gian thoải mái tại Quận 6? Hi Friends Gaming Song Hành với dàn máy hiện đại, dịch vụ chuyên nghiệp, đồ uống đa dạng – điểm đến lý tưởng cho game thủ khu vực trung tâm Sài Thành.",
    image: "https://hifriends.vn/wp-content/uploads/2026/01/NVA05965.jpg",
    location: "Quận 6 - HCM",
  },
  {
    title: "Hi Friends Gaming Tô Hiệu",
    desc: "Một không gian chiến game đẳng cấp tại Tân Phú với hệ thống máy tính cấu hình cao, ghế gaming êm ái, khu vực F&B rộng rãi. Nơi hội tụ của cộng đồng game thủ.",
    image: "https://hifriends.vn/wp-content/uploads/2025/03/hi-friends-to-hieu_002.jpg",
    location: "Tân Phú - HCM",
  },
  {
    title: "Hi Friends Gaming Hồng Lạc",
    desc: "Một địa điểm chiến game lý tưởng tại Tân Bình với không gian được thiết kế hiện đại, ánh sáng chuyên nghiệp, âm thanh sống động.",
    image: "https://hifriends.vn/wp-content/uploads/2025/03/hi-friends-hong-lac_009.jpg",
    location: "Tân Bình - HCM",
  },
];

const partnerLogos = Array.from({ length: 12 }, (_, i) => `/images/partners/partner-${String(i + 1).padStart(2, "0")}.jpg`);

export default function HistorySection() {
  return (
    <>
      {/* SECTION 1: "Our Brands" style - 100 Thieves is home to brands */}
      <section className="w-full bg-white py-16 md:py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-5 md:px-8 lg:px-16">
          {/* Label */}
          <ScrollReveal variant="up" delay={80} duration={600}>
            <div className="flex items-center gap-4 mb-4">
              <div className="w-8 h-[2px] bg-black"></div>
              <span className="label-small text-black/40">
                OUR BRANDS
              </span>
            </div>
          </ScrollReveal>

          {/* Statement */}
          <ScrollReveal variant="up" delay={150} duration={700}>
            <h2 className="font-druk text-black font-bold uppercase leading-[1.15] max-w-5xl"
                style={{ fontSize: "clamp(1.8rem, 4vw, 3rem)" }}>
              HI FRIENDS IS HOME TO BRANDS DESIGNED TO DISRUPT THE INDUSTRIES THEY COMPETE IN.
            </h2>
          </ScrollReveal>

          {/* Divider */}
          <div className="w-full h-px bg-neutral-200 my-8 md:my-10"></div>

          {/* Two brand cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
            {projects.slice(0, 2).map((project, i) => (
              <ScrollReveal key={project.title} variant="up" delay={200 + i * 100} duration={600}>
                <div className="group">
                  <div className="relative w-full overflow-hidden bg-neutral-100" style={{ paddingBottom: "75%" }}>
                    <img
                      src={project.image}
                      alt={project.title}
                      className="absolute inset-0 w-full h-full object-cover transition-all duration-700 group-hover:scale-105"
                    />
                    <div className="absolute top-3 left-3 bg-white text-black font-druk-wide text-[10px] tracking-[0.1em] px-2.5 py-1 uppercase shadow-sm">
                      {project.location}
                    </div>
                  </div>
                  <h3 className="font-druk text-2xl md:text-3xl text-black font-bold uppercase leading-[1.1] mt-4 md:mt-5">
                    {project.title}
                  </h3>
                  <p className="font-suisse text-[13px] leading-[18.2px] text-black/60 mt-2">
                    {project.desc}
                  </p>
                  <a
                    href="/du-an"
                    className="font-druk-wide inline-block mt-3 text-[14px] tracking-[0.15em] text-black hover:text-black/40 transition-colors duration-300 uppercase border-b border-black hover:border-black/40"
                  >
                    KHÁM PHÁ THÊM
                  </a>
                </div>
              </ScrollReveal>
            ))}
          </div>

          {/* Brand logos marquee strip */}
          <div className="mt-12 md:mt-16 pt-8 md:pt-10 border-t border-neutral-200">
            <div className="flex justify-center items-center gap-x-10 md:gap-x-14 overflow-x-auto scrollbar-hide">
              {partnerLogos.slice(0, 6).map((logo, i) => (
                <img
                  key={i}
                  src={logo}
                  alt={`Brand ${i + 1}`}
                  className="h-8 md:h-10 w-auto object-contain grayscale opacity-40 hover:opacity-70 transition duration-300 flex-shrink-0"
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: "ABOUT MATTHEW 'NADESHOT' HAAG" style */}
      <section className="w-full bg-neutral-50 py-16 md:py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-5 md:px-8 lg:px-16">
          <div className="flex flex-col lg:flex-row gap-10 lg:gap-14 xl:gap-20">
            {/* Left: Large image */}
            <div className="lg:w-1/2">
              <ScrollReveal variant="scale" delay={100} duration={700}>
                <div className="relative w-full overflow-hidden bg-neutral-100" style={{ paddingBottom: "125%" }}>
                  <img
                    src="https://hifriends.vn/wp-content/uploads/2025/03/hi-friends-hong-lac_009.jpg"
                    alt="Hi Friends Gaming Hồng Lạc"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                </div>
              </ScrollReveal>
            </div>

            {/* Right: Title + Bio */}
            <div className="lg:w-1/2 flex flex-col justify-center">
              <ScrollReveal variant="up" delay={150} duration={700}>
                <h2 className="font-druk text-black font-bold uppercase leading-[1.15] tracking-[-0.02em]"
                    style={{ fontSize: "clamp(2.5rem, 7vw, 5.625rem)" }}>
                  ABOUT HI<br />FRIENDS<br />GAMING
                </h2>
              </ScrollReveal>
              <div className="mt-6 md:mt-8 space-y-4 md:space-y-5">
                <ScrollReveal variant="up" delay={250} duration={700}>
                  <p className="font-suisse text-[13px] leading-[18.2px] text-black/70 text-justify">
                    Hi Friends Gaming là chuỗi trung tâm giải trí game tại TP.HCM, ra đời năm 2023 với chi nhánh
                    đầu tiên tại Hồng Lạc. Chúng tôi kết hợp hệ thống máy hiện đại, không gian sạch đẹp và dịch vụ
                    thân thiện để mang đến trải nghiệm giải trí trọn vẹn cho khách hàng.
                  </p>
                </ScrollReveal>
                <ScrollReveal variant="up" delay={350} duration={700}>
                  <p className="font-suisse text-[13px] leading-[18.2px] text-black/70 text-justify">
                    Đến nay, Hi Friends có 4 chi nhánh tại TP.HCM: Hồng Lạc, Tô Hiệu, Song Hành và Tỉnh Lộ 10.
                  </p>
                </ScrollReveal>
                <ScrollReveal variant="up" delay={450} duration={700}>
                  <p className="font-suisse text-[13px] leading-[18.2px] text-black/70 text-justify">
                    Với triết lý lấy khách hàng làm trọng tâm, chúng tôi không ngừng đổi mới và sáng tạo
                    để mang đến những giá trị tốt nhất cho cộng đồng game thủ và đối tác nhượng quyền.
                  </p>
                </ScrollReveal>
              </div>
              <ScrollReveal variant="up" delay={500} duration={700}>
                <a
                  href="/gioi-thieu"
                  className="font-druk-wide inline-block mt-6 md:mt-8 text-[14px] tracking-[0.15em] text-black hover:text-black/40 transition-colors duration-300 uppercase border-b border-black hover:border-black/40"
                >
                  TÌM HIỂU THÊM
                </a>
              </ScrollReveal>
            </div>
          </div>

          {/* Divider */}
          <div className="w-full h-px bg-neutral-200 my-12 md:my-14"></div>

          {/* Locations/Projects grid */}
          <ScrollReveal variant="up" delay={100} duration={600}>
            <div className="flex items-center gap-4 mb-8 md:mb-10">
              <div className="w-8 h-[2px] bg-black"></div>
              <span className="label-small text-black/40">
                OUR LOCATIONS
              </span>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 md:gap-8">
            {projects.map((project, i) => (
              <ScrollReveal key={project.title} variant="up" delay={150 + i * 100} duration={600}>
                <div className="group">
                  <div className="relative w-full overflow-hidden bg-neutral-100" style={{ paddingBottom: "100%" }}>
                    <img
                      src={project.image}
                      alt={project.title}
                      className="absolute inset-0 w-full h-full object-cover transition-all duration-700 group-hover:scale-105"
                    />
                  </div>
                  <h3 className="font-druk text-xl md:text-2xl text-black font-bold uppercase leading-[1.1] mt-3">
                    {project.title}
                  </h3>
                  <p className="font-druk-wide text-[11px] text-black/40 uppercase tracking-[0.1em] mt-1">
                    {project.location}
                  </p>
                  <p className="font-suisse text-[13px] leading-[18.2px] text-black/60 mt-2">
                    {project.desc}
                  </p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
