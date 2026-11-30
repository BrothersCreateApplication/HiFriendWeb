"use client";

import { useEffect, useRef, useState, type ReactNode, type CSSProperties } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CYAN, PINK, HOTLINE } from "@/components/BranchInfo";
import { Star } from "@/components/BranchFeature";
import { stores as staticStores, type Store } from "@/data/stores";

// Các khối trang chủ mới (20/11/2026), ghép vào trang chủ cũ:
// dãy băng đối tác, câu tuyên ngôn, 4 chi nhánh, trải nghiệm, vì sao chọn.
// Chuyển động nhẹ: hiện dần khi cuộn (opacity + transform), băng chạy chậm.

const container = "max-w-7xl mx-auto px-5 md:px-8 lg:px-16";
const btn =
  "inline-flex items-center justify-center gap-2 rounded-none bg-black text-white transition-colors duration-200 hover:bg-[#23c3f3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#23c3f3] px-5 py-3 font-druk-wide font-bold uppercase text-[12px] md:text-[13px] tracking-[0.08em] whitespace-nowrap";

/* ---------- Hiện dần khi cuộn (nhẹ, không blur) ---------- */
function Reveal({ children, className = "", delay = 0, y = 28 }: { children: ReactNode; className?: string; delay?: number; y?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setOn(true);
          io.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: on ? 1 : 0,
        transform: on ? "translate3d(0,0,0)" : `translate3d(0,${y}px,0)`,
        transition: `opacity .7s cubic-bezier(.16,1,.3,1) ${delay}ms, transform .7s cubic-bezier(.16,1,.3,1) ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

/* ---------- Headline chung: sao + khung xanh + khung hồng ---------- */
// 20/11/2026: mỗi headline lệch lên/xuống và nghiêng khác nhau (tilt = cặp class cho khung xanh / khung hồng)
function HL({
  a,
  b,
  tilt = ["-rotate-2", "rotate-3"],
  as: Tag = "h2",
  size = "md",
  center = false,
  endStar = false,
}: {
  a: string;
  b: string;
  as?: "h1" | "h2" | "h3";
  size?: "md" | "lg";
  center?: boolean;
  endStar?: boolean;
  tilt?: [string, string];
}) {
  const text = size === "lg" ? "text-[24px] sm:text-[32px] md:text-[40px]" : "text-[20px] sm:text-[24px] md:text-[30px]";
  return (
    <Tag
      className={`hf-hl flex flex-wrap items-center gap-x-3 md:gap-x-4 gap-y-2 font-druk font-black uppercase text-white leading-none ${center ? "justify-center" : ""} ${text}`}
    >
      <Star color={CYAN} rot="rotate-[8deg]" />
      <span className={`hf-hl-box relative inline-block px-[0.4em] pt-[0.32em] pb-[0.28em] ${tilt[0]}`} style={{ background: CYAN }}>
        {a}
      </span>
      <span className={`hf-hl-box relative inline-block px-[0.4em] pt-[0.32em] pb-[0.28em] whitespace-nowrap ${tilt[1]}`} style={{ background: PINK }}>
        {b}
      </span>
      {endStar && <Star color={PINK} rot="-rotate-[12deg]" />}
    </Tag>
  );
}

/* ---------- Dữ liệu tĩnh ---------- */
const EXPERIENCES = [
  {
    stat: "400Hz",
    title: "FPS đến 400Hz",
    desc: "Khu FPS và Dual Ryzen với màn hình tần số quét cao, chuột phím gaming chuẩn thi đấu.",
    img: "/images/branches/hi-friends-gaming-tinh-lo-10-khach-choi-game.webp",
    alt: "Game thủ chơi FPS tại Hi Friends Gaming Tỉnh Lộ 10",
  },
  {
    stat: "RTX 5070",
    title: "Stream & Bootcamp",
    desc: "Phòng Stream cấu hình RTX 5070 và khu Bootcamp cho đội nhóm luyện tập, thi đấu.",
    img: "/images/branches/hi-friends-gaming-to-hieu-stream-box-v2.webp",
    alt: "Phòng Stream tại Hi Friends Gaming Tô Hiệu",
  },
  {
    stat: "Private",
    title: "Couple & Private",
    desc: "Khu Couple và phòng Private Couple riêng tư để chơi cùng người thương, bạn thân.",
    img: "/images/branches/hi-friends-gaming-song-hanh-khu-choi-game-v2.webp",
    alt: "Khu chơi game tại Hi Friends Gaming Song Hành",
    highlight: true,
  },
];

const REASONS = [
  { n: "1", t: "Cấu hình mạnh", d: "Từ RTX 3060 đến RTX 5070, màn hình 165Hz đến 400Hz tùy khu chơi." },
  { n: "2", t: "Không gian đẹp", d: "Mỗi chi nhánh một concept riêng, ánh sáng LED, ghế gaming êm ái." },
  { n: "3", t: "Ăn uống tại chỗ", d: "Đồ ăn, nước uống phục vụ ngay trong không gian chơi." },
  { n: "4", t: "Sự kiện & giải đấu", d: "Đội Esport Hi Friends FC Online, giải đấu và hoạt động cộng đồng." },
];

const LOGOS = [
  { name: "Intel", file: "Intel-logo-2.png" },
  { name: "NVIDIA", file: "Nvidia_logo.svg.webp" },
  { name: "AMD", file: "AMD_Logo.png" },
  { name: "ASUS", file: "AsusTek-black-logo.png" },
  { name: "HyperX", file: "HyperX_Logo.svg.webp" },
  { name: "INNO3D", file: "inno3d-seeklogo.png" },
  { name: "Logitech", file: "Logitech_logo.png" },
  { name: "Samsung", file: "Samsung_Orig_Wordmark_BLACK_RGB.png" },
  { name: "KTC", file: "KTC-logo-bk-vertical.png" },
  { name: "Thermaltake", file: "Cropped-tt-premium-edition-logo-black-1.png" },
];


export function HomeStyles() {
  return (
    <style>{`
        @keyframes hf2Marquee{from{transform:translate3d(0,0,0)}to{transform:translate3d(-33.333%,0,0)}}
        .hf2-track{animation:hf2Marquee 38s linear infinite;will-change:transform}
        .hf2-track-rev{animation-direction:reverse}
        @keyframes hf2Spin{to{transform:rotate(360deg)}}
        .hf2-spin{animation:hf2Spin 14s linear infinite}
        @keyframes hf2Sway{0%,100%{rotate:-2deg;translate:0 0}50%{rotate:1deg;translate:0 -3px}}
        @keyframes hf2SwayB{0%,100%{rotate:2deg;translate:0 0}50%{rotate:-1deg;translate:0 -3px}}
        @keyframes hf2Wiggle{0%,100%{rotate:0deg;scale:1}50%{rotate:25deg;scale:1.08}}
        .hf2-sway{animation:hf2Sway 3.6s ease-in-out infinite}
        .hf2-sway-b{animation:hf2SwayB 4.2s ease-in-out infinite}
        .hf2-wiggle{animation:hf2Wiggle 5s ease-in-out infinite}
        .hf2-star-btn{transition:transform .35s cubic-bezier(.34,1.56,.64,1)}
        .hf2-star-btn:hover{transform:scale(1.25)}
        .hf2-star-btn:hover .hf2-wiggle{animation-duration:1.2s}
        @keyframes hf2Pop{0%{rotate:0deg;scale:1}40%{scale:1.45}100%{rotate:360deg;scale:1}}
        .hf2-pop{animation:hf2Pop .7s cubic-bezier(.34,1.56,.64,1),hf2Wiggle 5s ease-in-out .7s infinite}
        .hf2-word{transition:transform .3s cubic-bezier(.34,1.56,.64,1),color .2s}
        .hf2-word:hover{transform:translate3d(0,-8px,0) rotate(-3deg);color:var(--hf2-c)}
        .hf2-chip{transition:scale .3s cubic-bezier(.34,1.56,.64,1)}
        .hf2-chip:hover{animation-play-state:paused;rotate:0deg;scale:1.08}
        @keyframes hf2ChipPop{0%{scale:1}35%{scale:1.22;rotate:-6deg}70%{scale:.96;rotate:4deg}100%{scale:1}}
        .hf2-chip-pop{animation:hf2ChipPop .6s cubic-bezier(.34,1.56,.64,1)}
        .hf2-chip-pop.hf2-sway{animation:hf2ChipPop .6s cubic-bezier(.34,1.56,.64,1),hf2Sway 3.6s ease-in-out .6s infinite}
        .hf2-chip-pop.hf2-sway-b{animation:hf2ChipPop .6s cubic-bezier(.34,1.56,.64,1),hf2SwayB 4.2s ease-in-out .6s infinite}
        .hf2-num{transition:rotate .4s cubic-bezier(.34,1.56,.64,1),translate .4s cubic-bezier(.34,1.56,.64,1)}
        .hf2-card:hover .hf2-num{rotate:0deg;translate:0 -3px}
        .hf2-card:active .hf2-num{translate:0 1px;transition-duration:.12s}
        /* Icon điện thoại + nút gọi: cùng nghiêng, rê chuột vào cụm thì cả 2 thẳng lại và nhấc nhẹ như headline */
        .hf2-call > a{transition:rotate .4s cubic-bezier(.34,1.56,.64,1),translate .4s cubic-bezier(.34,1.56,.64,1)}
        .hf2-call > a + a{transition-delay:.06s}
        .hf2-call:hover > a{rotate:0deg;translate:0 -3px}
        .hf2-card{transition:transform .35s cubic-bezier(.16,1,.3,1),box-shadow .35s}
        .hf2-card:hover{transform:translate3d(0,-6px,0);box-shadow:0 14px 30px -14px rgba(0,0,0,.35)}
        .hf2-card img{transition:transform .6s cubic-bezier(.16,1,.3,1)}
        .hf2-card:hover img{transform:scale(1.05)}
        .hf2-logo-band{animation:hf2Marquee 42s linear infinite}
        .hf2-band:hover .hf2-logo-band,.hf2-band:hover .hf2-track{animation-play-state:paused}
    `}</style>
  );
}

export function PartnerRibbon() {
  return (
    <section aria-label="Đồng hành cùng các thương hiệu" className="hf2-band relative bg-white py-14 md:py-20 [overflow-x:clip]">
      <div className="relative">
        {/* Băng đen: chữ chạy ngược chiều */}
        <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 rotate-[3deg] scale-x-[1.08] bg-black py-3 md:py-4">
          <div className="hf2-track hf2-track-rev flex w-max">
            {[0, 1, 2].map((k) => (
              <div key={k} className="flex shrink-0 items-center" aria-hidden={k > 0}>
                {Array.from({ length: 4 }).map((_, j) => (
                  <span key={j} className="flex items-center">
                    <span className="px-5 md:px-7 font-druk font-black uppercase text-white text-[15px] md:text-[20px] leading-none whitespace-nowrap">
                      Đồng hành cùng các thương hiệu
                    </span>
                    <span className="font-druk text-[18px] md:text-[22px] leading-none" style={{ color: CYAN }} aria-hidden="true">
                      ✱
                    </span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
        {/* Băng hồng: logo trắng chạy */}
        <div className="relative -rotate-[2deg] scale-x-[1.08] py-4 md:py-5" style={{ background: PINK }}>
          <div className="hf2-logo-band flex w-max items-center">
            {[0, 1, 2].map((k) => (
              <div key={k} className="flex shrink-0 items-center" aria-hidden={k > 0}>
                {LOGOS.map((l) => (
                  <span key={l.file + k} className="flex items-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`/images/logodoitac/${l.file}`}
                      alt={k === 0 ? l.name : ""}
                      loading="lazy"
                      className="object-contain h-7 md:h-9 w-auto max-w-[130px] mx-6 md:mx-9 brightness-0 invert"
                    />
                    <span className="font-druk text-[18px] md:text-[22px] leading-none text-white/80" aria-hidden="true">
                      ✱
                    </span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// Ngôi sao tương tác: rê chuột thì xoay nhanh + phóng to, bấm thì xoay một vòng nảy lên (20/11/2026)
function PlayStar({ color, rot }: { color: string; rot: string }) {
  const [spin, setSpin] = useState(0);
  return (
    <button
      type="button"
      aria-label="Ngôi sao Hi Friends"
      onClick={() => setSpin((n) => n + 1)}
      className="hf2-star-btn inline-flex align-middle text-[0.8em] cursor-pointer bg-transparent border-0 p-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black"
    >
      <span key={spin} className={`hf2-wiggle inline-flex ${spin ? "hf2-pop" : ""}`}>
        <Star color={color} rot={rot} />
      </span>
    </button>
  );
}

// Chữ thường trong câu tuyên ngôn: rê chuột thì nhảy lên, nghiêng nhẹ và đổi màu xanh / hồng
function W({ t, c }: { t: string; c: string }) {
  return (
    <span className="hf2-word inline-block" style={{ "--hf2-c": c } as CSSProperties}>
      {t}
    </span>
  );
}

// Mảng màu: rê chuột thì thẳng lại và phóng to, bấm thì nảy
function Chip({ t, bg, cls }: { t: string; bg: string; cls: string }) {
  const [n, setN] = useState(0);
  return (
    <span
      key={n}
      onClick={() => setN((x) => x + 1)}
      className={`hf2-chip ${cls} ${n ? "hf2-chip-pop" : ""} inline-block cursor-pointer px-[0.2em] pt-[0.22em] pb-[0.04em] leading-[1.1] text-white`}
      style={{ background: bg }}
    >
      {t}
    </span>
  );
}

// Câu tuyên ngôn tương tác (20/11/2026): từng chữ nhảy khi rê, mảng màu và sao bấm được
export function Statement() {
  return (
    <section className="bg-white py-16 md:py-24">
      <div className={container}>
        <Reveal>
          <p
            className="hf2-statement font-druk font-black uppercase text-black text-center leading-[1.25] text-[26px] sm:text-[36px] md:text-[48px] lg:text-[58px] select-none"
          >
            <W t="Hi" c={CYAN} /> <W t="Friends" c={PINK} />{" "}
            <PlayStar color={PINK} rot="-rotate-[12deg]" />{" "}
            <Chip t="kết nối" bg={PINK} cls="hf2-sway-b rotate-2" /> <W t="những" c={CYAN} /> <W t="người" c={PINK} />
            <br className="hidden md:block" /> <W t="có" c={PINK} /> <W t="chung" c={CYAN} />{" "}
            <Chip t="đam mê" bg={CYAN} cls="hf2-sway -rotate-2" />{" "}
            <PlayStar color={CYAN} rot="rotate-[8deg]" /> <W t="gaming" c={PINK} />
          </p>
        </Reveal>
      </div>
    </section>
  );
}

// Ảnh từng chi nhánh làm nền thẻ (20/11/2026)
const BRANCH_IMG = (slug: string) => `/images/branches/hi-friends-gaming-${slug}-khong-gian.webp`;
const TAG_COLORS = [PINK, CYAN, CYAN, PINK];

// 26/11/2026: danh sách chi nhánh truyền từ trang (dữ liệu sửa ở admin > Chi nhánh); thiếu thì dùng dữ liệu trong code
export function BranchCards({ stores = staticStores }: { stores?: Store[] }) {
  return (
    // 20/11/2026: bỏ nền đen, thẻ chi nhánh dùng ảnh thật + lớp gradient tối phía dưới để chữ rõ
    <section className="relative bg-white overflow-hidden py-16 md:py-24">
      <div className={`${container} relative`}>
        <div className="grid lg:grid-cols-[1fr_auto] gap-6 items-end">
          <Reveal>
            <HL a="Hệ thống" b="Các chi nhánh" size="lg" tilt={["-rotate-2 top-[-0.14em]", "rotate-3 top-[0.18em]"]} />
          </Reveal>
        </div>

        <div className="grid sm:grid-cols-2 gap-5 md:gap-6 mt-10 md:mt-14">
          {stores.map((s, i) => {
            return (
              <Reveal key={s.slug} delay={(i % 2) * 120}>
                <Link href={`/he-thong-2f/${s.slug}`} aria-label={`Xem chi nhánh ${s.shortName}`} className="hf2-card relative block h-full">
                  <div className="relative h-full min-h-[230px] md:min-h-[265px] overflow-hidden bg-black flex flex-col justify-end p-6 md:p-8 text-white">
                    <img
                      src={BRANCH_IMG(s.slug)}
                      alt={`Không gian Hi Friends Gaming ${s.shortName}`}
                      loading="lazy"
                      className="absolute inset-0 w-full h-full object-cover brightness-[1.15] saturate-[1.1]"
                    />
                    <div
                      className="absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-black/75 to-black/0"
                      aria-hidden="true"
                    />
                    <div className="relative [text-shadow:0_2px_10px_rgba(0,0,0,0.55)]">
                      <h3 className="font-druk font-black uppercase text-[24px] md:text-[30px] leading-[1.02]">{s.shortName}</h3>
                      <p className="font-suisse text-[14px] md:text-[15px] mt-3 relative pl-6 text-white/90">
                        {/* Icon địa chỉ riêng của HF, màu trắng (20/11/2026) */}
                        <img
                          src="/images/icon-dia-chi-hf-trang.png"
                          alt=""
                          aria-hidden="true"
                          className="no-round absolute left-0 top-[2px] w-[17px] h-[17px] object-contain"
                        />
                        {s.address}
                      </p>
                    </div>
                  </div>
                  <span
                    className="absolute -top-3 right-5 z-10 rotate-3 px-3 py-1.5 font-druk font-black uppercase text-white text-[13px] md:text-[15px] leading-none"
                    style={{ background: TAG_COLORS[i % TAG_COLORS.length] }}
                  >
                    {`${s.capacity || (s.slug === "tinh-lo-10" ? "70+" : "")} máy`}
                  </span>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function ExperienceCards() {
  return (
    <section className="bg-white pt-2 md:pt-4 pb-16 md:pb-24">{/* 23/11/2026: kéo lên, giảm khoảng trống phía trên */}
      <div className={container}>
        {/* 23/11/2026: chỉ còn headline (bỏ nút "Xem tất cả" và câu mô tả) */}
        <Reveal>
          <HL a="Trải nghiệm" b="Dành cho bạn" size="lg" tilt={["rotate-2 top-[0.16em]", "-rotate-2 top-[-0.12em]"]} />
        </Reveal>

        <div className="grid md:grid-cols-3 gap-5 md:gap-6 mt-10 md:mt-14">
          {EXPERIENCES.map((e, i) => (
            <Reveal key={e.title} delay={i * 110}>
              <Link
                href="/he-thong-2f"
                className={`hf2-card group flex flex-col h-full p-6 md:p-8 bg-[#fafafa]`}
              >
                {/* 23/11/2026: bỏ ảnh — ô chữ nêu điểm đặc biệt của từng khu chơi */}
                <span className="font-druk font-black uppercase leading-none text-[40px] md:text-[52px]" style={{ color: i % 2 ? PINK : CYAN }}>{e.stat}</span>
                <h3 className="font-druk font-black uppercase text-black text-[20px] md:text-[24px] leading-[1.05] mt-4">{e.title}</h3>
                <p className="font-suisse text-[15px] leading-[1.6] text-black/70 mt-3">{e.desc}</p>
                <span className="mt-auto pt-6 inline-flex items-center gap-1.5 font-druk-wide font-bold uppercase text-[11px] tracking-[0.1em] text-black group-hover:text-[#23c3f3] transition-colors">
                  Xem chi nhánh <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function WhyHiFriends() {
  return (
    <section className="bg-white py-16 md:py-24">
      <div className={container}>
        <Reveal>
          <HL a="Vì sao chọn" b="Hi Friends" center endStar tilt={["rotate-1 top-[0.12em]", "rotate-3 top-[-0.18em]"]} />
        </Reveal>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6 mt-12 md:mt-14">
          {REASONS.map((r, i) => (
            <Reveal key={r.n} delay={i * 100}>
              <div className="hf2-card relative h-full bg-[#fafafa] p-6 pt-10">
                <span
                  className={`hf2-num absolute -top-5 right-5 ${i % 2 ? "rotate-6" : "-rotate-6"} w-12 h-12 flex items-center justify-center font-druk-wide font-black text-white text-[26px] leading-none [-webkit-text-stroke:0.6px_#fff]`}
                  style={{ background: i % 2 ? PINK : CYAN }}
                >
                  {r.n}
                </span>
                <h3 className="font-druk font-black uppercase text-black text-[18px] md:text-[20px] leading-[1.1]">{r.t}</h3>
                <p className="font-suisse text-[14px] leading-[1.6] text-black/70 mt-3">{r.d}</p>
              </div>
            </Reveal>
          ))}
        </div>

        {/* Dải kêu gọi */}
        <Reveal delay={120}>
          <div className="mt-14 md:mt-16 bg-[#fafafa] text-black p-7 md:p-10 grid md:grid-cols-[1fr_auto] gap-6 items-center">
            <div>
              <p className="hf-hl font-druk font-black uppercase text-[24px] md:text-[34px] leading-[1.05]">
                Ghé Hi Friends{" "}
                <span className="hf-hl-box relative inline-block -rotate-2 px-[0.25em] pt-[0.3em] pb-[0.18em] leading-none align-middle text-white" style={{ background: PINK }}>
                  hôm nay
                </span>
              </p>
              <p className="font-suisse text-[15px] text-black/65 mt-3">Gọi hotline để giữ máy hoặc hỏi về ưu đãi Double Day X2 giá trị nạp.</p>
            </div>
            <div className="hf2-call flex flex-wrap items-center gap-4">
              {/* Icon điện thoại dạng shape: ô hồng nghiêng, rê chuột thì thẳng lại; icon đứng yên (20/11/2026) */}
              <a
                href={`tel:${HOTLINE.replace(/\D/g, "")}`}
                aria-label={`Gọi hotline ${HOTLINE}`}
                className="hf2-phone group inline-flex items-center justify-center w-12 h-12 rotate-6 text-white"
                style={{ background: PINK }}
              >
                {/* Icon điện thoại dạng shape (khối đặc, không phải nét viền) */}
                <svg viewBox="0 0 24 24" className="w-[26px] h-[26px]" fill="currentColor" stroke="currentColor" strokeWidth={1.6} strokeLinejoin="round" aria-hidden="true">
                  <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.02-.24c1.12.37 2.33.57 3.57.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1.02l-2.2 2.2z" />
                </svg>
              </a>
              <a href={`tel:${HOTLINE.replace(/\D/g, "")}`} className={`${btn.replace("bg-black", "bg-[#23c3f3]").replace("hover:bg-[#23c3f3]", "")} -rotate-2`}>
                Gọi {HOTLINE}
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
