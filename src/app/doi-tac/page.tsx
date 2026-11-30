"use client";

import { useEffect, useRef, useState } from "react";
import { submitLead } from "@/lib/leads-client";
import type React from "react";
import { Star } from "@/components/BranchFeature";
import { CYAN, PINK } from "@/components/BranchInfo";

// Bố cục lại 18/11/2026 cho đồng bộ với trang Hệ thống HF và trang chi tiết chi nhánh:
// tiêu đề sao + khung xanh + khung hồng, nội dung không khung viền, ảnh bo góc, nút vuông đen rê chuột đổi xanh,
// đường kẻ mảnh ngăn cách các mục. Dãy băng đen chạy chữ đã bỏ. Bản cũ: page.tsx.bak-truoc-dong-bo.

const franchiseProducts = [
  {
    id: "e-gaming",
    name: "HI FRIENDS E-GAMING",
    short: "E-Gaming",
    tagline: "Mô hình phòng game nhỏ gọn – Tối ưu vốn, vận hành thông minh",
    scale: "20 – 50 PC",
    investment: "Từ 500 triệu – 1.2 tỷ VNĐ",
    fee: "40 triệu VNĐ",
    royalty: "5% doanh thu hàng tháng",
    contract: "5 năm (tái ký miễn phí)",
    image: "https://hifriends.vn/wp-content/uploads/2026/01/E-GAMING.png",
    features: [
      "Diện tích mặt bằng: 80 – 150m²",
      "Cấu hình PC: Tầm trung – Cao (RTX 3060 trở lên)",
      "Hệ thống F&B: Mini bar + đồ uống đóng gói",
      "Hệ thống quản lý: Phần mềm QLVH + Camera AI",
      "Nhân sự: 3 – 5 người/ca",
      "Thời gian hoàn vốn dự kiến: 18 – 24 tháng",
    ],
  },
  {
    id: "gaming-center",
    name: "HI FRIENDS GAMING CENTER",
    short: "Gaming Center",
    tagline: "Mô hình giải trí tổng hợp – Quy mô lớn, doanh thu vượt trội",
    scale: "60 – 120+ PC",
    investment: "Từ 2 tỷ – 5 tỷ VNĐ",
    fee: "80 triệu VNĐ",
    royalty: "4% doanh thu hàng tháng",
    contract: "7 năm (tái ký miễn phí)",
    image: "/images/branches/hi-friends-gaming-tinh-lo-10-vip-zone-dong-khach.webp",
    features: [
      "Diện tích mặt bằng: 200 – 500m²",
      "Cấu hình PC: Cao cấp (RTX 4070 trở lên)",
      "Khu chức năng: F&B, VIP Room, Streaming, Event",
      "Hệ thống quản lý: Phần mềm toàn diện + AI Analytics",
      "Nhân sự: 8 – 15 người/ca",
      "Thời gian hoàn vốn dự kiến: 24 – 30 tháng",
    ],
  },
];

// Icon dạng khối đặc (shape) thay cho icon nét mảnh (18/11/2026)
const MonitorIcon = () => (
  <svg width="40" height="40" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <rect x="1.5" y="2.5" width="21" height="14.5" rx="2" />
    <rect x="10" y="17" width="4" height="3" />
    <rect x="6.5" y="19.5" width="11" height="2.5" rx="1" />
  </svg>
);
const FnBIcon = () => (
  <svg width="40" height="40" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path fillRule="evenodd" d="M2 8h15v2h1.5a4 4 0 0 1 0 8H16.6A5 5 0 0 1 12 21H7a5 5 0 0 1-5-5V8zm15 4.5v3h1.5a1.5 1.5 0 0 0 0-3H17z" />
    <rect x="5" y="1.5" width="2.2" height="4.5" rx="1.1" />
    <rect x="9" y="1.5" width="2.2" height="4.5" rx="1.1" />
    <rect x="13" y="1.5" width="2.2" height="4.5" rx="1.1" />
  </svg>
);
const UsersIcon = () => (
  <svg width="40" height="40" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <circle cx="9" cy="7" r="4.2" />
    <path d="M1 21v-1.5A5.5 5.5 0 0 1 6.5 14h5a5.5 5.5 0 0 1 5.5 5.5V21z" />
    <circle cx="17.5" cy="8" r="3.2" />
    <path d="M18.5 21v-1.5c0-2-.8-3.8-2.1-5.1A4.6 4.6 0 0 1 23 18.5V21z" />
  </svg>
);
const MegaphoneIcon = () => (
  <svg width="40" height="40" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M5 2.5h14A2.5 2.5 0 0 1 21.5 5v10a2.5 2.5 0 0 1-2.5 2.5H8.5L3.5 22V5A2.5 2.5 0 0 1 5 2.5z" />
  </svg>
);
const SettingsIcon = () => (
  <svg width="40" height="40" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path fillRule="evenodd" d="M20.05 8.97 L22.93 9.56 L22.93 14.44 L20.05 15.03 L19.83 15.55 L21.46 18.00 L18.00 21.46 L15.55 19.83 L15.03 20.05 L14.44 22.93 L9.56 22.93 L8.97 20.05 L8.45 19.83 L6.00 21.46 L2.54 18.00 L4.17 15.55 L3.95 15.03 L1.07 14.44 L1.07 9.56 L3.95 8.97 L4.17 8.45 L2.54 6.00 L6.00 2.54 L8.45 4.17 L8.97 3.95 L9.56 1.07 L14.44 1.07 L15.03 3.95 L15.55 4.17 L18.00 2.54 L21.46 6.00 L19.83 8.45 Z M15.6 12a3.6 3.6 0 1 0-7.2 0a3.6 3.6 0 1 0 7.2 0Z" />
  </svg>
);

const ecosystemItems = [
  { icon: MonitorIcon, title: "CÔNG NGHỆ - KỸ THUẬT", desc: "Hệ thống phần cứng đồng bộ, cấu hình PC tối ưu. Phần mềm quản lý phòng game toàn diện: tính tiền, quản lý thành viên, báo cáo real-time. Camera AI phân tích hành vi khách hàng." },
  { icon: FnBIcon, title: "F&B", desc: "Thực đơn đồ uống & thức ăn nhanh được nghiên cứu và tối ưu theo thị hiếu game thủ. Công thức pha chế độc quyền, quy trình vệ sinh chuẩn. Quản lý tồn kho thông minh." },
  { icon: UsersIcon, title: "TUYỂN DỤNG & ĐÀO TẠO", desc: "Bộ tiêu chuẩn tuyển dụng nhân sự. Giáo trình đào tạo bài bản: từ kỹ năng vận hành, chăm sóc khách hàng đến quản lý đội nhóm. Đào tạo lại định kỳ và cập nhật xu hướng mới." },
  { icon: MegaphoneIcon, title: "MARKETING & EVENT", desc: "Kế hoạch marketing khai trương trọn gói. Chiến lược Social Media, SEO, Google Ads. Tổ chức giải đấu, mini game, sự kiện cộng đồng hàng tuần. Brand guideline đồng bộ." },
  { icon: SettingsIcon, title: "SETUP & VẬN HÀNH", desc: "Tư vấn mặt bằng, thiết kế thi công trọn gói theo chuẩn thương hiệu. Bàn giao quy trình vận hành chi tiết. Hỗ trợ kỹ thuật 24/7. Nâng cấp, bảo trì định kỳ." },
];

const faqItems = [
  { q: "Tôi cần bao nhiêu vốn để mở Hi Friends E-Gaming?", a: "Mô hình E-Gaming phù hợp với vốn từ 500 triệu đến 1.2 tỷ đồng, tùy quy mô và vị trí mặt bằng." },
  { q: "Tôi có cần kinh nghiệm về game/net không?", a: "Không cần! Chúng tôi đào tạo toàn diện từ vận hành, quản lý đến marketing. Bạn chỉ cần đam mê và tinh thần kinh doanh." },
  { q: "Thời gian từ ký hợp đồng đến khai trương bao lâu?", a: "Trung bình 45-60 ngày cho E-Gaming, 60-90 ngày cho Gaming Center, bao gồm thi công, lắp đặt và đào tạo." },
  { q: "Hi Friends hỗ trợ tìm mặt bằng không?", a: "Có, đội ngũ phát triển của chúng tôi sẽ hỗ trợ tìm kiếm, đánh giá và tư vấn mặt bằng phù hợp tại khu vực bạn mong muốn." },
];

// Nút cơ bản dùng chung trên web: nền đen, góc vuông, rê chuột đổi xanh
const btn =
  "inline-flex items-center justify-center rounded-none bg-black text-white transition-colors duration-200 hover:bg-[#23c3f3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#23c3f3] px-5 py-3 font-druk-wide font-bold uppercase text-[12px] md:text-[13px] tracking-[0.08em] whitespace-nowrap";
const input =
  "w-full px-4 py-3 bg-white border border-black/10 rounded-none font-suisse text-sm text-black placeholder:text-black/30 focus:outline-none focus:border-black/30 transition-colors";
const label = "font-suisse font-semibold text-[13px] text-black/60 block mb-1.5";
/* Hiệu ứng hiện dần khi cuộn, bản nhẹ riêng cho trang này (18/11/2026): chỉ đổi opacity + transform,
   không dùng filter/blur và "transition: all" như ScrollReveal chung, nên không làm khựng lúc mở trang. */
function Reveal({ children, className = "", delay = 0, duration = 600 }: { children: React.ReactNode; className?: string; variant?: string; delay?: number; duration?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisible(true); io.disconnect(); } }, { threshold: 0.1, rootMargin: "0px 0px -40px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={className} style={{
      opacity: visible ? 1 : 0,
      transform: visible ? "none" : "translate3d(0,24px,0)",
      transition: `opacity ${duration}ms cubic-bezier(.22,1,.36,1) ${delay}ms, transform ${duration}ms cubic-bezier(.22,1,.36,1) ${delay}ms`,
      willChange: visible ? "auto" : "opacity, transform",
    }}>{children}</div>
  );
}

const container = "max-w-6xl mx-auto px-5 md:px-8";

// Tiêu đề đồng bộ với headline chi nhánh: sao xanh + khung xanh + khung hồng (có chuyển động khi rê chuột)
// Lệch lên/xuống tự nhiên cho từng tiêu đề (18/11/2026): chọn cố định theo chữ để lần nào tải trang cũng giống nhau
const OFFSETS = [
  { a: "-rotate-2 top-[-0.14em]", b: "rotate-3 top-[0.18em]" },
  { a: "rotate-2 top-[0.16em]", b: "-rotate-2 top-[-0.12em]" },
  { a: "-rotate-3 top-[-0.06em]", b: "rotate-1 top-[0.22em]" },
  { a: "rotate-1 top-[0.12em]", b: "rotate-3 top-[-0.18em]" },
  { a: "-rotate-1 top-[-0.2em]", b: "-rotate-3 top-[0.1em]" },
];
const pickOffset = (key: string) => OFFSETS[[...key].reduce((n, c) => n + c.charCodeAt(0), 0) % OFFSETS.length];

// hero: to hơn, căn giữa màn hình trên một hàng (máy tính), thêm sao hồng bên phải (18/11/2026)
function StarTitle({ a, b, as: Tag = "h2", size = "md", center = false, endStar = false }: { a: string; b: string; as?: "h1" | "h2"; size?: "hero" | "lg" | "md"; center?: boolean; endStar?: boolean }) {
  const hero = size === "hero";
  const o = hero ? { a: "-rotate-2", b: "rotate-3" } : pickOffset(a + b);
  const text = hero
    ? "text-[26px] sm:text-[34px] md:text-[42px] lg:text-[54px] justify-center lg:flex-nowrap mx-auto w-fit max-w-full"
    : size === "lg"
      ? "text-[24px] sm:text-[32px] md:text-[40px]"
      : "text-[20px] sm:text-[24px] md:text-[30px]";
  return (
    <Tag className={`hf-hl flex flex-wrap items-center gap-x-3 md:gap-x-4 gap-y-2 font-druk font-black uppercase text-white leading-none ${center ? "justify-center" : ""} ${text}`}>
      <span className={hero ? "hf-in hf-in-star1 inline-flex" : "inline-flex"}><Star color={CYAN} rot="rotate-[8deg]" /></span>
      <span className={`hf-hl-box relative inline-block px-[0.4em] pt-[0.32em] pb-[0.28em] ${o.a} ${hero ? "hf-in hf-in-left" : ""}`} style={{ background: CYAN }}>{a}</span>
      <span className={`hf-hl-box relative inline-block px-[0.4em] pt-[0.32em] pb-[0.28em] whitespace-nowrap ${o.b} ${hero ? "hf-in hf-in-right" : ""}`} style={{ background: PINK }}>{b}</span>
      {hero && <span className="hf-in hf-in-star2 inline-flex"><Star color={PINK} rot="-rotate-[12deg]" /></span>}
      {!hero && endStar && <span className="inline-flex"><Star color={PINK} rot="-rotate-[12deg]" /></span>}
    </Tag>
  );
}

// Đường kẻ mảnh ngăn cách các mục, giống trang Hệ thống HF
const Divider = () => (
  <div className={container} aria-hidden="true">
    <div className="border-t border-black/15" />
  </div>
);

export default function DoiTacPage() {
  const [registered, setRegistered] = useState(false);
  // Chờ trình duyệt vẽ xong trang (2 khung hình) rồi mới chạy hiệu ứng đầu trang, tránh chạy chồng lúc trang đang tải
  const [go, setGo] = useState(false);
  useEffect(() => {
    let r2 = 0;
    const r1 = requestAnimationFrame(() => { r2 = requestAnimationFrame(() => setGo(true)); });
    return () => { cancelAnimationFrame(r1); cancelAnimationFrame(r2); };
  }, []);
  const [form, setForm] = useState({ name: "", phone: "", email: "", model: "", location: "", investment: "", message: "" });
  // Bảng "Liên hệ hợp tác" mở ngay trong trang, không chuyển sang trang Liên hệ (20/11/2026)
  const showContact = true; // 20/11/2026: bỏ nút, bảng liên hệ luôn hiện
  const [contactSent, setContactSent] = useState(false);
  const [contact, setContact] = useState({ name: "", phone: "", email: "", company: "", message: "" });
  // 26/11/2026: 2 form trang này lưu vào kho "Data nhượng quyền" trên server (trước đây chỉ lưu localStorage của khách)
  const [contactSending, setContactSending] = useState(false);
  const [contactError, setContactError] = useState("");
  const handleContact = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!contact.name || !contact.phone || contactSending) return;
    setContactSending(true);
    setContactError("");
    const err = await submitLead({
      kind: "franchise",
      form: "Liên hệ hợp tác",
      name: contact.name,
      phone: contact.phone,
      email: contact.email,
      company: contact.company,
      message: contact.message,
      website: (new FormData(e.currentTarget).get("website") as string) || "",
    });
    setContactSending(false);
    if (err) return setContactError(err);
    setContactSent(true);
  };

  const [regSending, setRegSending] = useState(false);
  const [regError, setRegError] = useState("");
  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!form.name || !form.phone || regSending) return;
    setRegSending(true);
    setRegError("");
    const err = await submitLead({
      kind: "franchise",
      form: "Đăng ký nhượng quyền",
      name: form.name,
      phone: form.phone,
      email: form.email,
      model: form.model,
      area: form.location,
      budget: form.investment,
      message: form.message,
      website: (new FormData(e.currentTarget).get("website") as string) || "",
    });
    setRegSending(false);
    if (err) return setRegError(err);
    setRegistered(true);
  };

  return (
    <>
      {/* Hiệu ứng vào trang giống slogan trang About Us (18/11/2026): khung xanh trượt từ trái, khung hồng trượt từ phải,
          2 dấu sao bật ra và xoay, câu mô tả hiện lên sau. Dùng transform nên không đụng hiệu ứng rê chuột. */}
      <style>{`
        /* Bản mượt hơn (18/11/2026): quãng trượt ngắn, không nảy quá đà, chạy trên GPU */
        @keyframes hfInLeft{from{opacity:0;transform:translate3d(-40px,0,0)}to{opacity:1;transform:translate3d(0,0,0)}}
        @keyframes hfInRight{from{opacity:0;transform:translate3d(40px,0,0)}to{opacity:1;transform:translate3d(0,0,0)}}
        @keyframes hfInStar{from{opacity:0;transform:scale(.4) rotate(-120deg)}to{opacity:1;transform:scale(1) rotate(0deg)}}
        @keyframes hfInUp{from{opacity:0;transform:translate3d(0,10px,0)}to{opacity:1;transform:translate3d(0,0,0)}}
        .hf-in,.hf-in-up{opacity:0}
        .hf-go .hf-in{animation:.8s cubic-bezier(.22,1,.36,1) both;will-change:transform,opacity;backface-visibility:hidden}
        .hf-go .hf-in-left{animation-name:hfInLeft;animation-delay:0s}
        .hf-go .hf-in-right{animation-name:hfInRight;animation-delay:.1s}
        .hf-go .hf-in-star1{animation-name:hfInStar;animation-delay:.3s;animation-duration:.7s}
        .hf-go .hf-in-star2{animation-name:hfInStar;animation-delay:.4s;animation-duration:.7s}
        .hf-go .hf-in-up{animation:hfInUp .7s cubic-bezier(.22,1,.36,1) .5s both;will-change:transform,opacity}
        @media (prefers-reduced-motion: reduce){.hf-in,.hf-in-up{opacity:1}.hf-go .hf-in,.hf-go .hf-in-up{animation:none}}
      `}</style>

      {/* Đầu trang */}
      <section className={`${container} pt-16 md:pt-24 pb-14 md:pb-20 text-center ${go ? "hf-go" : ""}`}>
        <div>
          <StarTitle as="h1" size="hero" a="Hợp tác" b="Nhượng quyền" />
          <p className="hf-in-up font-suisse text-[17px] md:text-[20px] leading-[1.6] text-black/70 mt-8 md:mt-10 max-w-2xl mx-auto text-center text-balance">
            Đồng hành cùng Hi Friends Gaming
            <br />
            Mở phòng game thành công với mô hình nhượng quyền chuyên nghiệp.
          </p>
        </div>
      </section>

      {/* Hai mô hình nhượng quyền: chữ trái, ảnh phải (xen kẽ), ngăn cách bằng đường kẻ mảnh */}
      <Divider />
      <section className={container}>
        <div className="divide-y divide-black/15">
          {franchiseProducts.map((product, i) => {
            const accent = i % 2 ? PINK : CYAN;
            const stats = [
              { label: "Mức đầu tư", value: product.investment },
              { label: "Phí nhượng quyền", value: product.fee },
              { label: "Phí duy trì", value: product.royalty },
              { label: "Thời hạn", value: product.contract },
            ];
            return (
              <div key={product.id} className="py-12 md:py-16">
                <Reveal variant="up" duration={700}>
                  <StarTitle a="Hi Friends" b={product.short} />
                  <div className={`mt-6 md:mt-8 grid gap-6 lg:gap-12 lg:grid-cols-[42%_1fr]`}>
                    {/* 20/11/2026: cả hai mô hình đều ảnh trái, chữ phải. Ảnh nhỏ lại (tối đa 540px, tỉ lệ 4:3, canh giữa theo chiều dọc) và góc vuông */}
                    <div className={`relative w-full aspect-[4/3] lg:max-w-[540px] lg:self-center overflow-hidden bg-black lg:order-1 lg:justify-self-start`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={product.image} alt={product.name} loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover" />
                    </div>
                    {/* 20/11/2026: khối nội dung dời sát bên phải */}
                    <div className={`flex flex-col justify-center min-w-0 lg:order-2 lg:justify-self-end lg:w-fit lg:max-w-full`}>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                        {/* 20/11/2026: nhãn đồng bộ kiểu headline (khung màu nghiêng, chữ trắng, rê chuột thì thẳng lại) */}
                        <span className="hf-hl inline-flex">
                          <span className={`hf-hl-box inline-block px-[0.6em] pt-[0.4em] pb-[0.32em] font-druk font-black uppercase text-white leading-none text-[12px] md:text-[14px] ${i === 0 ? "-rotate-2" : "rotate-2"}`} style={{ background: CYAN }}>
                            {i === 0 ? "Mô hình cơ bản" : "Mô hình cao cấp"}
                          </span>
                        </span>
                        <span className="font-druk-wide font-bold uppercase text-black text-[12px] md:text-[14px] tracking-[0.04em]">{product.scale}</span>
                      </div>
                      <p className="font-suisse font-bold uppercase text-black text-[18px] md:text-[22px] leading-snug mt-4 text-balance">{/* 20/11/2026: xuống hàng tại dấu "–" và bỏ dấu gạch */}{product.tagline.split(" – ").map((part, k, arr) => (<span key={k}>{part}{k < arr.length - 1 && <br />}</span>))}</p>

                      <dl className="grid grid-cols-2 gap-x-4 md:gap-x-6 gap-y-4 mt-6">
                        {stats.map((s) => (
                          <div key={s.label} className="border-l border-black/25 pl-4">
                            <dt className="font-suisse text-[13px] md:text-[14px] text-black/60">{s.label}</dt>
                            <dd className="font-suisse font-bold text-black text-[15px] md:text-[16px] xl:text-[17px] sm:whitespace-nowrap mt-0.5 text-balance">{s.value}</dd>
                          </div>
                        ))}
                      </dl>

                      <ul className="mt-6 space-y-1.5 font-suisse text-[15px] md:text-[16px] text-black/80">
                        {product.features.map((f) => (
                          <li key={f} className="relative pl-4">
                            <span className="absolute left-0" aria-hidden="true">•</span>
                            {f}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </Reveal>
              </div>
            );
          })}
        </div>
      </section>

      <Divider />

      {/* Hệ sinh thái cốt lõi */}
      <section className={`${container} py-12 md:py-16`}>
        <Reveal variant="up" duration={600}>
          <StarTitle a="Hệ sinh thái" b="Cốt lõi" />
        </Reveal>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5 mt-8">
          {ecosystemItems.map((item, i) => (
            <Reveal key={item.title} variant="up" delay={i * 80} duration={600}>
              <div className="h-full bg-neutral-50 rounded-none p-6 md:p-7">
                <div style={{ color: i % 2 ? PINK : CYAN }}>
                  <item.icon />
                </div>
                <h3 className="font-druk-wide text-[13px] text-black font-bold uppercase tracking-[0.06em] mt-4">{item.title}</h3>
                <p className="font-suisse text-[14px] leading-[1.6] text-black/70 mt-2 text-pretty">{item.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <Divider />

      {/* Tại sao chọn Hi Friends: số liệu dạng Diện tích/Số lượng máy của trang Hệ thống */}
      <section className={`${container} py-12 md:py-16`}>
        <Reveal variant="up" duration={600}>
          <StarTitle a="Tại sao" b="Chọn Hi Friends" />
        </Reveal>
        <dl className="grid grid-cols-3 gap-y-8 mt-8 md:mt-10">
          {[
            { value: "95%", label: "Tỷ lệ hài lòng" },
            { value: "24/7", label: "Hỗ trợ kỹ thuật" },
            { value: "10+", label: "Năm kinh nghiệm" },
          ].map((stat, i) => (
            <div key={stat.label} className={i > 0 ? "border-l border-black/25 pl-4 md:pl-7" : ""}>
              <dt className="font-suisse text-[13px] md:text-[14px] text-black/60">{stat.label}</dt>
              <dd className="font-druk font-black not-italic tabular-nums text-black text-[30px] sm:text-[36px] md:text-[48px] leading-none mt-2"><Odometer value={stat.value} delay={i * 150} /></dd>
            </div>
          ))}
        </dl>
      </section>

      <Divider />

      {/* Câu hỏi thường gặp */}
      <section className={`${container} py-12 md:py-16`}>
        <Reveal variant="up" duration={600}>
          <StarTitle a="Câu hỏi" b="Thường gặp" />
        </Reveal>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5 mt-8">
          {faqItems.map((faq, i) => (
            <Reveal key={i} variant="up" delay={i * 80} duration={600}>
              <div className="h-full bg-neutral-50 rounded-none p-6 md:p-7">
                <p className="font-suisse font-bold text-[16px] md:text-[17px] text-black">{faq.q}</p>
                <p className="font-suisse text-[15px] leading-[1.6] text-black/70 mt-2 text-pretty">{faq.a}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <Divider />

      {/* Đăng ký nhượng quyền */}
      <section className={`${container} py-12 md:py-16`}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 lg:items-center">
          {/* Cụm tiêu đề + mô tả căn giữa trong cột trái (18/11/2026) */}
          <Reveal variant="up" duration={600} className="text-center">
            <StarTitle a="Đăng ký" b="Nhượng quyền" center size="lg" />
            <p className="font-suisse text-[18px] md:text-[21px] leading-[1.55] text-black/70 mt-6 max-w-lg mx-auto text-balance">
              Điền thông tin đăng ký, chuyên viên tư vấn của Hi Friends sẽ liên hệ trong vòng 24 giờ.
            </p>
          </Reveal>

          <div>
            {registered ? (
              <div className="py-6 text-center">
                <SuccessMark />
                <p className="hf-ok-up font-druk font-black uppercase text-[20px] text-[#22c55e]" style={{ animationDelay: "0.45s" }}>Đăng ký thành công!</p>
                <p className="hf-ok-up font-suisse text-[15px] text-black/70 mt-2" style={{ animationDelay: "0.55s" }}>Chúng tôi sẽ liên hệ với {form.name} trong vòng 24 giờ qua số điện thoại {form.phone}.</p>
                <button onClick={() => setRegistered(false)} className={`${btn} mt-5`}>Đăng ký lại</button>
              </div>
            ) : (
              // Form đăng ký hiện sẵn, không cần bấm "Đăng ký ngay" (18/11/2026)
              <form onSubmit={handleRegister} className="">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className={label}>Họ và tên *</label>
                    <input type="text" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} className={input} required />
                  </div>
                  <div>
                    <label className={label}>Số điện thoại *</label>
                    <input type="tel" value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} className={input} required />
                  </div>
                  <div>
                    <label className={label}>Email</label>
                    <input type="email" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} className={input} />
                  </div>
                  <div>
                    <label className={label}>Mô hình quan tâm</label>
                    <select value={form.model} onChange={(e) => setForm((p) => ({ ...p, model: e.target.value }))} className={input}>
                      <option value="">-- Chọn --</option>
                      <option>HI FRIENDS E-GAMING</option>
                      <option>HI FRIENDS GAMING CENTER</option>
                      <option>Chưa xác định</option>
                    </select>
                  </div>
                  <div>
                    <label className={label}>Khu vực đầu tư</label>
                    <input type="text" value={form.location} onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))} className={input} placeholder="VD: Quận 6, HCM" />
                  </div>
                  <div className="md:col-span-2">
                    <label className={label}>Ngân sách dự kiến</label>
                    <select value={form.investment} onChange={(e) => setForm((p) => ({ ...p, investment: e.target.value }))} className={input}>
                      <option value="">-- Chọn --</option>
                      <option>Dưới 500 triệu</option>
                      <option>500 triệu – 1 tỷ</option>
                      <option>1 tỷ – 2 tỷ</option>
                      <option>2 tỷ – 5 tỷ</option>
                      <option>Trên 5 tỷ</option>
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className={label}>Ghi chú</label>
                    <textarea rows={3} value={form.message} onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))} className={`${input} resize-none`} />
                  </div>
                </div>
                <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
                {regError && <p role="alert" className="font-suisse text-[14px] text-red-600 mt-4">{regError}</p>}
                <button type="submit" disabled={regSending} className={`${btn.replace("bg-black", "bg-[#23c3f3]").replace("hover:bg-[#23c3f3]", "hover:bg-black")} w-full mt-6 disabled:opacity-60`}>{regSending ? "Đang gửi..." : "Gửi đăng ký"}</button>
              </form>
            )}
          </div>
        </div>
      </section>

      <Divider />

      {/* Đối tác */}
      <section className={`${container} py-12 md:py-16`}>
        {/* Tiêu đề căn giữa, thêm sao hồng ở cuối (20/11/2026) */}
        <Reveal variant="up" duration={600} className="text-center">
          <StarTitle a="Đối tác" b="Của chúng tôi" center endStar />
          <p className="font-suisse text-[16px] md:text-[17px] text-black/70 mt-5">Hàng trăm đối tác tin tưởng hợp tác cùng Hi Friends.</p>
        </Reveal>

        {/* Bảng liên hệ hợp tác luôn hiện ngay bên dưới, không có nút đóng/mở (20/11/2026) */}
        <div
          id="bang-lien-he-hop-tac"
          className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out ${showContact ? "grid-rows-[1fr] opacity-100 mt-8" : "grid-rows-[0fr] opacity-0"}`}
        >
          <div className="overflow-hidden">
            {contactSent ? (
              <div className="py-6 text-center">
                <SuccessMark />
                <p className="hf-ok-up font-druk font-black uppercase text-[20px] text-[#22c55e]" style={{ animationDelay: "0.45s" }}>Gửi liên hệ thành công!</p>
                <p className="hf-ok-up font-suisse text-[15px] text-black/70 mt-2" style={{ animationDelay: "0.55s" }}>Hi Friends sẽ liên hệ với {contact.name} qua số {contact.phone} trong thời gian sớm nhất.</p>
                <button type="button" onClick={() => setContactSent(false)} className={`${btn} mt-5`}>Gửi liên hệ khác</button>
              </div>
            ) : (
              <form onSubmit={handleContact} className="">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={label}>Họ và tên *</label>
                    <input type="text" value={contact.name} onChange={(e) => setContact((p) => ({ ...p, name: e.target.value }))} className={input} required tabIndex={showContact ? 0 : -1} />
                  </div>
                  <div>
                    <label className={label}>Số điện thoại *</label>
                    <input type="tel" value={contact.phone} onChange={(e) => setContact((p) => ({ ...p, phone: e.target.value }))} className={input} required tabIndex={showContact ? 0 : -1} />
                  </div>
                  <div>
                    <label className={label}>Email</label>
                    <input type="email" value={contact.email} onChange={(e) => setContact((p) => ({ ...p, email: e.target.value }))} className={input} tabIndex={showContact ? 0 : -1} />
                  </div>
                  <div>
                    <label className={label}>Công ty / Thương hiệu</label>
                    <input type="text" value={contact.company} onChange={(e) => setContact((p) => ({ ...p, company: e.target.value }))} className={input} tabIndex={showContact ? 0 : -1} />
                  </div>
                  <div className="md:col-span-2">
                    <label className={label}>Nội dung hợp tác</label>
                    <textarea rows={3} value={contact.message} onChange={(e) => setContact((p) => ({ ...p, message: e.target.value }))} className={`${input} resize-none`} placeholder="VD: tài trợ giải đấu, cung cấp thiết bị, hợp tác truyền thông..." tabIndex={showContact ? 0 : -1} />
                  </div>
                </div>
                <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
                {contactError && <p role="alert" className="font-suisse text-[14px] text-red-600 mt-4">{contactError}</p>}
                <button type="submit" disabled={contactSending} tabIndex={showContact ? 0 : -1} className={`${btn.replace("bg-black", "bg-[#23c3f3]").replace("hover:bg-[#23c3f3]", "hover:bg-black")} w-full mt-6 disabled:opacity-60`}>{contactSending ? "Đang gửi..." : "Gửi liên hệ"}</button>
              </form>
            )}
          </div>
        </div>
      </section>

      <Divider />
      <div className="pb-4 md:pb-6" />
    </>
  );
}

// Hiệu ứng Odometer (20/11/2026): mỗi chữ số là một cột 0–9 cuộn xuống tới số đích khi khối số liệu cuộn vào màn hình.
// Chỉ dùng transform nên nhẹ; chạy một lần, không lặp.
function Odometer({ value, delay = 0 }: { value: string; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setOn(true);
          io.disconnect();
        }
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const chars = value.split("");
  let digitIndex = 0;
  return (
    <span ref={ref} className="inline-flex items-start" aria-label={value} role="text">
      {chars.map((ch, k) => {
        if (!/[0-9]/.test(ch)) {
          return (
            <span key={k} aria-hidden="true" className="inline-block h-[1.1em] leading-[1.1em]">
              {ch}
            </span>
          );
        }
        const d = Number(ch);
        const n = digitIndex++;
        // dải 0–9 lặp 2 lần để số cuộn qua một vòng rồi dừng ở số đích
        const target = 10 + d;
        return (
          <span key={k} aria-hidden="true" className="relative inline-block h-[1.1em] overflow-hidden">
            <span
              className="flex flex-col leading-[1.1em]"
              style={{
                transform: `translateY(${on ? -target * 1.1 : 0}em)`,
                transition: `transform ${1400 + n * 250}ms cubic-bezier(0.16, 1, 0.3, 1) ${delay + n * 80}ms`,
                willChange: "transform",
              }}
            >
              {Array.from({ length: 20 }, (_, j) => (
                <span key={j} className="h-[1.1em]">{j % 10}</span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
}

// Hiệu ứng đăng ký thành công (20/11/2026): ô xanh bật ra, dấu tích tự vẽ, pháo giấy xanh lá bung quanh, chữ trồi lên.
const CONFETTI = [
  { x: -70, y: -40, c: "#16a34a", r: 40 }, { x: 70, y: -46, c: "#22c55e", r: -30 }, { x: -86, y: 10, c: "#22c55e", r: 70 },
  { x: 88, y: 6, c: "#16a34a", r: -60 }, { x: -50, y: 50, c: "#16a34a", r: 20 }, { x: 54, y: 48, c: "#22c55e", r: -20 },
  { x: -20, y: -66, c: "#22c55e", r: 15 }, { x: 24, y: -64, c: "#16a34a", r: -45 }, { x: 0, y: 64, c: "#86efac", r: 45 },
  { x: -100, y: -18, c: "#86efac", r: 10 },
];
function SuccessMark() {
  return (
    <span className="relative mx-auto mb-4 flex h-14 w-14 items-center justify-center" aria-hidden="true">
      <style>{`
        @keyframes hfOkPop{0%{transform:scale(0) rotate(-45deg)}60%{transform:scale(1.18) rotate(-2deg)}100%{transform:scale(1) rotate(-6deg)}}
        @keyframes hfOkDraw{to{stroke-dashoffset:0}}
        @keyframes hfOkBurst{0%{transform:translate(0,0) rotate(0) scale(.4);opacity:1}80%{opacity:1}100%{transform:translate(var(--dx),var(--dy)) rotate(var(--r)) scale(1);opacity:0}}
        @keyframes hfOkUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
        .hf-ok-box{animation:hfOkPop .55s cubic-bezier(.34,1.56,.64,1) both}
        .hf-ok-path{stroke-dasharray:24;stroke-dashoffset:24;animation:hfOkDraw .35s ease-out .4s forwards}
        .hf-ok-bit{position:absolute;left:50%;top:50%;width:8px;height:8px;margin:-4px 0 0 -4px;opacity:0;animation:hfOkBurst .8s cubic-bezier(.22,1,.36,1) .3s both}
        .hf-ok-up{animation:hfOkUp .45s ease-out both}
      `}</style>
      {CONFETTI.map((b, k) => (
        <span key={k} className="hf-ok-bit" style={{ background: b.c, ["--dx" as string]: `${b.x}px`, ["--dy" as string]: `${b.y}px`, ["--r" as string]: `${b.r * 4}deg` } as React.CSSProperties} />
      ))}
      <span className="hf-ok-box flex h-14 w-14 items-center justify-center bg-[#22c55e]">{/* 20/11/2026: xanh lá báo thành công */}
        <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="#fff" strokeWidth="4.2" strokeLinecap="square">
          <path className="hf-ok-path" d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      </span>
    </span>
  );
}
