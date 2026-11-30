"use client";

import ScrollReveal from "@/components/ScrollReveal";

const featuredProduct = {
  name: "HI FRIENDS GAMING JERSEY 2026",
  price: "399.000đ",
  desc: "Áo đấu chính thức của Hi Friends Gaming mùa giải 2026. Chất liệu vải microfiber cao cấp, thấm hút mồ hôi, phù hợp cho cả chơi game và hoạt động thể thao. Thiết kế cổ tròn, tay ngắn với logo HF đặc trưng.",
  image: "https://hifriends.vn/wp-content/uploads/2026/01/NVA05965.jpg",
  colors: ["Trắng", "Đen", "Xanh"],
  sizes: ["S", "M", "L", "XL", "XXL"],
};

const products = [
  {
    name: "HF GAMING T-SHIRT",
    price: "199.000đ",
    image: "https://hifriends.vn/wp-content/uploads/2026/01/NVA05965.jpg",
    badge: "BÁN CHẠY",
  },
  {
    name: "HF GAMING HOODIE",
    price: "499.000đ",
    image: "https://hifriends.vn/wp-content/uploads/2025/03/hi-friends-to-hieu_002.jpg",
    badge: null,
  },
  {
    name: "HF GAMING CAP",
    price: "149.000đ",
    image: "https://hifriends.vn/wp-content/uploads/2025/03/hi-friends-hong-lac_009.jpg",
    badge: "MỚI",
  },
  {
    name: "HF GAMING MUG",
    price: "89.000đ",
    image: "https://hifriends.vn/wp-content/uploads/2026/01/NVB8543.jpg",
    badge: null,
  },
  {
    name: "HF GAMING MOUSEPAD",
    price: "249.000đ",
    image: "https://hifriends.vn/wp-content/uploads/2025/03/icon-hi-friends-nhuong-quyen_010.png",
    badge: null,
  },
  {
    name: "HF GAMING STICKER PACK",
    price: "29.000đ",
    image: "https://hifriends.vn/wp-content/uploads/2025/03/icon-hi-friends-nhuong-quyen_013.png",
    badge: "GIÁ RẺ",
  },
];

export default function CuaHangPage() {
  return (
    <>
      {/* Hero - Featured Product */}
      <section className="w-full bg-white pt-6 md:pt-10 lg:pt-14">
        <div className="max-w-7xl mx-auto px-5 md:px-8 lg:px-16">
          <div className="flex flex-col lg:flex-row gap-4 lg:gap-8 xl:gap-12">
            <div className="hidden lg:flex flex-col items-center flex-shrink-0 pt-5">
              <span className="label-small section-label-vertical">CỬA HÀNG</span>
            </div>
            <div className="flex-1 min-w-0">
              <span className="lg:hidden label-small block mb-3">CỬA HÀNG</span>
              <ScrollReveal variant="scale" delay={120} duration={700}>
                <h1 className="font-druk text-black font-bold uppercase leading-[0.9]"
                  style={{ fontSize: "clamp(2rem, 4.5vw, 3.75rem)" }}>
                  CỬA HÀNG ONLINE
                </h1>
              </ScrollReveal>
              <ScrollReveal variant="up" delay={300} duration={700}>
                <p className="font-suisse text-[17px] leading-[23.8px] text-black/60 mt-4 max-w-2xl">
                  Merchandise chính thức của Hi Friends Gaming
                </p>
              </ScrollReveal>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Product */}
      <section className="w-full bg-white py-8 md:py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-5 md:px-8 lg:px-16">
          <ScrollReveal variant="up" delay={100} duration={700}>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 bg-neutral-50">
              {/* Image */}
              <div className="relative h-[350px] md:h-[500px] overflow-hidden">
                <img
                  src={featuredProduct.image}
                  alt={featuredProduct.name}
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute top-4 left-4 bg-black text-white font-druk-wide text-[10px] tracking-[0.15em] px-3 py-1.5 uppercase">
                  SẢN PHẨM NỔI BẬT
                </div>
              </div>

              {/* Info */}
              <div className="flex flex-col justify-center p-8 md:p-10 lg:p-12">
                <span className="font-druk-wide text-[10px] tracking-[0.15em] text-black/40 uppercase font-bold">
                  Mùa Giải 2026
                </span>
                <h2 className="font-druk text-[28px] md:text-[36px] lg:text-[42px] text-black font-bold uppercase leading-[1.05] tracking-[-0.01em] mt-2">
                  {featuredProduct.name}
                </h2>
                <p className="font-druk text-[32px] md:text-[40px] text-black font-bold mt-3">
                  {featuredProduct.price}
                </p>
                <p className="font-suisse text-[15px] leading-[24px] text-black/60 mt-4">
                  {featuredProduct.desc}
                </p>

                {/* Colors */}
                <div className="mt-6">
                  <p className="font-druk-wide text-[10px] tracking-[0.15em] text-black/50 uppercase font-bold">Màu sắc</p>
                  <div className="flex gap-2 mt-2">
                    {featuredProduct.colors.map((c) => (
                      <span key={c} className="font-suisse text-[12px] border border-neutral-300 px-3 py-1.5 text-black/70 hover:border-black hover:text-black transition-colors cursor-pointer">
                        {c}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Sizes */}
                <div className="mt-4">
                  <p className="font-druk-wide text-[10px] tracking-[0.15em] text-black/50 uppercase font-bold">Kích cỡ</p>
                  <div className="flex gap-2 mt-2">
                    {featuredProduct.sizes.map((s) => (
                      <span key={s} className="font-suisse text-[12px] border border-neutral-300 px-3 py-1.5 text-black/70 hover:border-black hover:text-black transition-colors cursor-pointer min-w-[36px] text-center">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                {/* CTA */}
                <div className="flex flex-col sm:flex-row gap-3 mt-8">
                  <button className="font-druk-wide text-[12px] tracking-[0.15em] bg-black text-white px-8 py-3.5 hover:bg-black/80 transition-all uppercase flex-1">
                    THÊM VÀO GIỎ
                  </button>
                  <button className="font-druk-wide text-[12px] tracking-[0.15em] border-2 border-black text-black px-8 py-3.5 hover:bg-black hover:text-white transition-all uppercase flex-1">
                    MUA NGAY
                  </button>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Divider */}
      <div className="max-w-7xl mx-auto px-5 md:px-8 lg:px-16">
        <div className="w-full h-px bg-neutral-200"></div>
      </div>

      {/* Product Grid */}
      <section className="w-full bg-white py-12 md:py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-5 md:px-8 lg:px-16">
          <div className="flex items-center gap-4 mb-8 md:mb-10">
            <div className="w-8 h-[2px] bg-black"></div>
            <span className="font-druk-wide text-[12px] text-black/40 uppercase tracking-[0.15em] font-bold">
              DANH MỤC
            </span>
          </div>

          <ScrollReveal variant="up" delay={100} duration={600}>
            <h2 className="font-druk text-[28px] md:text-[36px] text-black font-bold uppercase leading-[1.05] tracking-[-0.01em] max-w-3xl">
              Tất Cả Sản Phẩm
            </h2>
          </ScrollReveal>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-4 md:gap-6 lg:gap-8 mt-8">
            {products.map((product, i) => (
              <ScrollReveal key={product.name} variant="up" delay={i * 80} duration={600}>
                <div className="group cursor-pointer">
                  {/* Image */}
                  <div className="relative w-full overflow-hidden bg-neutral-100" style={{ paddingBottom: "100%" }}>
                    <img
                      src={product.image}
                      alt={product.name}
                      className="absolute inset-0 w-full h-full object-cover transition-all duration-700 group-hover:scale-105"
                    />
                    {product.badge && (
                      <div className="absolute top-3 left-3 bg-black text-white font-druk-wide text-[9px] tracking-[0.1em] px-2.5 py-1 uppercase">
                        {product.badge}
                      </div>
                    )}
                    {/* Quick add overlay */}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-500 flex items-end justify-center pb-0 group-hover:pb-6">
                      <span className="font-druk-wide text-[10px] tracking-[0.15em] bg-white text-black px-6 py-2.5 uppercase opacity-0 group-hover:opacity-100 transition-all duration-500 translate-y-4 group-hover:translate-y-0 shadow-sm">
                        XEM NHANH
                      </span>
                    </div>
                  </div>

                  {/* Info */}
                  <div className="mt-3 md:mt-4">
                    <h3 className="font-druk-wide text-[13px] md:text-[14px] text-black font-bold uppercase tracking-[0.02em] leading-tight">
                      {product.name}
                    </h3>
                    <p className="font-druk text-[16px] md:text-[18px] text-black font-bold mt-1">
                      {product.price}
                    </p>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="w-full bg-white pb-16 md:pb-20 lg:pb-24">
        <div className="max-w-7xl mx-auto px-5 md:px-8 lg:px-16">
          <div className="bg-black p-8 md:p-12 lg:p-16 text-center">
            <ScrollReveal variant="up" delay={100} duration={600}>
              <h2 className="font-druk text-white font-bold uppercase leading-[0.9]"
                style={{ fontSize: "clamp(1.5rem, 3.5vw, 2.5rem)" }}>
                Đồng Hành Cùng Hi Friends
              </h2>
              <p className="font-suisse text-[17px] leading-[23.8px] text-white/60 mt-3 max-w-xl mx-auto">
                Đăng ký nhận tin để không bỏ lỡ các sản phẩm và sự kiện mới nhất
              </p>
              <form onSubmit={(e) => e.preventDefault()} className="mt-6 max-w-md mx-auto flex flex-col sm:flex-row gap-3">
                <input
                  type="email"
                  placeholder="Email của bạn"
                  className="flex-1 bg-white/10 border border-white/30 px-4 py-3 text-sm text-white placeholder:text-white/50 outline-none focus:border-white transition-colors font-suisse"
                />
                <button
                  type="submit"
                  className="font-druk-wide bg-white text-black text-[14px] tracking-[0.15em] px-6 py-3 hover:bg-white/80 transition-all uppercase whitespace-nowrap"
                >
                  ĐĂNG KÝ
                </button>
              </form>
            </ScrollReveal>
          </div>
        </div>
      </section>
    </>
  );
}
