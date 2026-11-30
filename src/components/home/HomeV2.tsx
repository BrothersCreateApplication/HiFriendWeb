"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import { CYAN, PINK, HOTLINE } from "@/components/BranchInfo";
import { Star } from "@/components/BranchFeature";
import GallerySection from "@/components/GallerySection";
import { stores, getMinPrice } from "@/data/stores";
import { articleHref, formatDate } from "@/data/news-utils";
import type { NewsItem } from "@/data/news";

// Trang chủ bố cục mới (20/11/2026), lấy cảm hứng từ 2 mẫu Fen gửi:
// hero chữ lớn + dãy băng chéo, khối trải nghiệm 3 thẻ, khối tối 4 chi nhánh, dải đối tác,
// câu tuyên ngôn lớn có ảnh chèn, ảnh khoảnh khắc, tin tức, lý do chọn Hi Friends, liên hệ.
// Đồng bộ với các trang khác: headline sao + khung xanh/hồng, nút đen góc vuông, ảnh góc vuông.
// Chuyển động nhẹ: hiện dần khi cuộn (chỉ opacity + transform), dãy băng chạy chậm, ảnh hero bồng bềnh.

const container = "max-w-7xl mx-auto px-5 md:px-8 lg:px-16";
const btn =
  "inline-flex items-center justify-center gap-2 rounded-none bg-black text-white transition-colors duration-200 hover:bg-[#23c3f3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#23c3f3] px-5 py-3 font-druk-wide font-bold uppercase text-[12px] md:text-[13px] tracking-[0.08em] whitespace-nowrap";
const btnLight =
  "inline-flex items-center justify-center gap-2 rounded-none bg-white text-black border-2 border-black transition-colors duration-200 hover:bg-black hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black px-5 py-[10px] font-druk-wide font-bold uppercase text-[12px] md:text-[13px] tracking-[0.08em] whitespace-nowrap";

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
function HL({
  a,
  b,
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
}) {
  const text = size === "lg" ? "text-[24px] sm:text-[32px] md:text-[40px]" : "text-[20px] sm:text-[24px] md:text-[30px]";
  return (
    <Tag
      className={`hf-hl flex flex-wrap items-center gap-x-3 md:gap-x-4 gap-y-2 font-druk font-black uppercase text-white leading-none ${center ? "justify-center" : ""} ${text}`}
    >
      <Star color={CYAN} rot="rotate-[8deg]" />
      <span className="hf-hl-box relative inline-block px-[0.4em] pt-[0.32em] pb-[0.28em] -rotate-2" style={{ background: CYAN }}>
        {a}
      </span>
      <span className="hf-hl-box relative inline-block px-[0.4em] pt-[0.32em] pb-[0.28em] whitespace-nowrap rotate-3" style={{ background: PINK }}>
        {b}
      </span>
      {endStar && <Star color={PINK} rot="-rotate-[12deg]" />}
    </Tag>
  );
}

/* ---------- Dãy băng chữ chạy (CSS, nhẹ) ---------- */
const TAGS = ["Gaming", "Esport", "FPS 400Hz", "Stream Box", "Couple", "Bootcamp", "MOBA", "Better Together"];
function Ribbon({ bg, color, reverse = false, rot }: { bg: string; color: string; reverse?: boolean; rot: string }) {
  const row = (
    <div className="flex shrink-0 items-center">
      {TAGS.map((t) => (
        <span key={t} className="flex items-center">
          <span className="px-5 md:px-7 font-druk font-black uppercase text-[15px] md:text-[20px] leading-none whitespace-nowrap" style={{ color }}>
            {t}
          </span>
          <span className="font-druk text-[18px] md:text-[22px] leading-none" style={{ color }} aria-hidden="true">
            ✱
          </span>
        </span>
      ))}
    </div>
  );
  return (
    <div className={`${rot} scale-x-[1.08] origin-center py-3 md:py-4`} style={{ background: bg }}>
      <div className={`hf2-track flex w-max ${reverse ? "hf2-track-rev" : ""}`}>
        {row}
        {row}
        {row}
      </div>
    </div>
  );
}

/* ---------- Dữ liệu tĩnh ---------- */
const EXPERIENCES = [
  {
    title: "FPS đến 400Hz",
    desc: "Khu FPS và Dual Ryzen với màn hình tần số quét cao, chuột phím gaming chuẩn thi đấu.",
    img: "/images/branches/hi-friends-gaming-tinh-lo-10-khach-choi-game.webp",
    alt: "Game thủ chơi FPS tại Hi Friends Gaming Tỉnh Lộ 10",
  },
  {
    title: "Stream & Bootcamp",
    desc: "Phòng Stream cấu hình RTX 5070 và khu Bootcamp cho đội nhóm luyện tập, thi đấu.",
    img: "/images/branches/hi-friends-gaming-to-hieu-stream-box-v2.webp",
    alt: "Phòng Stream tại Hi Friends Gaming Tô Hiệu",
  },
  {
    title: "Couple & Private",
    desc: "Khu Couple và phòng Private Couple riêng tư để chơi cùng người thương, bạn thân.",
    img: "/images/branches/hi-friends-gaming-song-hanh-khu-choi-game-v2.webp",
    alt: "Khu chơi game tại Hi Friends Gaming Song Hành",
    highlight: true,
  },
];

const REASONS = [
  { n: "01", t: "Cấu hình mạnh", d: "Từ RTX 3060 đến RTX 5070, màn hình 165Hz đến 400Hz tùy khu chơi." },
  { n: "02", t: "Không gian đẹp", d: "Mỗi chi nhánh một concept riêng, ánh sáng LED, ghế gaming êm ái." },
  { n: "03", t: "Ăn uống tại chỗ", d: "Đồ ăn, nước uống phục vụ ngay trong không gian chơi." },
  { n: "04", t: "Sự kiện & giải đấu", d: "Đội Esport Hi Friends FC Online, giải đấu và hoạt động cộng đồng." },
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

// Màu thẻ chi nhánh xen kẽ giống mẫu: xanh, trắng, hồng, viền
const CARD_STYLES = [
  { box: "bg-[#23c3f3] text-black border-2 border-[#23c3f3]", tag: PINK, sub: "text-black/75" },
  { box: "bg-white text-black border-2 border-white", tag: CYAN, sub: "text-black/65" },
  { box: "bg-[#e92a90] text-white border-2 border-[#e92a90]", tag: CYAN, sub: "text-white/85" },
  { box: "bg-black text-white border-2 border-white/70", tag: PINK, sub: "text-white/70" },
];

export default function HomeV2({ latestNews }: { latestNews: NewsItem[] }) {
  const [go, setGo] = useState(false);
  useEffect(() => {
    let r2 = 0;
    const r1 = requestAnimationFrame(() => {
      r2 = requestAnimationFrame(() => setGo(true));
    });
    return () => {
      cancelAnimationFrame(r1);
      cancelAnimationFrame(r2);
    };
  }, []);

  return (
    <div className={`hf2 ${go ? "hf2-go" : ""}`}>
      <style>{`
        @keyframes hf2Marquee{from{transform:translate3d(0,0,0)}to{transform:translate3d(-33.333%,0,0)}}
        .hf2-track{animation:hf2Marquee 38s linear infinite;will-change:transform}
        .hf2-track-rev{animation-direction:reverse}
        .hf2-ribbons:hover .hf2-track{animation-play-state:paused}
        @keyframes hf2Float{0%,100%{transform:translate3d(0,0,0)}50%{transform:translate3d(0,-10px,0)}}
        @keyframes hf2FloatB{0%,100%{transform:translate3d(0,0,0)}50%{transform:translate3d(0,8px,0)}}
        .hf2-float{animation:hf2Float 6s ease-in-out infinite}
        .hf2-float-b{animation:hf2FloatB 7s ease-in-out infinite}
        @keyframes hf2Spin{to{transform:rotate(360deg)}}
        .hf2-spin{animation:hf2Spin 14s linear infinite}
        .hf2-in{opacity:0}
        .hf2-go .hf2-in{animation:hf2In .8s cubic-bezier(.16,1,.3,1) both}
        @keyframes hf2In{from{opacity:0;transform:translate3d(0,24px,0)}to{opacity:1;transform:translate3d(0,0,0)}}
        .hf2-d1{animation-delay:.08s!important}.hf2-d2{animation-delay:.18s!important}.hf2-d3{animation-delay:.3s!important}.hf2-d4{animation-delay:.42s!important}
        .hf2-card{transition:transform .35s cubic-bezier(.16,1,.3,1),box-shadow .35s}
        .hf2-card:hover{transform:translate3d(0,-6px,0);box-shadow:0 14px 30px -14px rgba(0,0,0,.35)}
        .hf2-card img{transition:transform .6s cubic-bezier(.16,1,.3,1)}
        .hf2-card:hover img{transform:scale(1.05)}
        .hf2-logos{animation:hf2Marquee 40s linear infinite}
      `}</style>

      {/* ================= HERO ================= */}
      <section className="relative overflow-hidden bg-[#23c3f3] pt-[72px] lg:pt-[80px]">
        {/* Sao lớn mờ làm nền */}
        <img
          src="/images/sao-xanh-hf.png"
          alt=""
          aria-hidden="true"
          className="hf2-spin pointer-events-none absolute -right-24 -top-10 w-[420px] md:w-[560px] opacity-25 mix-blend-screen select-none"
        />
        <div className={`${container} relative grid lg:grid-cols-[1.15fr_0.85fr] gap-10 lg:gap-6 items-center pt-10 md:pt-14 pb-28 md:pb-36`}>
          <div className="relative z-10">
            <p className="hf2-in hf2-d1 inline-flex items-center gap-2 bg-black text-white px-3 py-1.5 font-druk-wide font-bold uppercase text-[11px] md:text-[12px] tracking-[0.1em]">
              <span className="w-2 h-2" style={{ background: PINK }} aria-hidden="true" />
              Hi Friends Gaming · 4 chi nhánh TP.HCM
            </p>
            <h1 className="hf2-in hf2-d2 mt-6 font-druk font-black uppercase text-white leading-[0.92] tracking-[-0.01em] text-[44px] sm:text-[64px] md:text-[84px] xl:text-[104px] [text-shadow:0_4px_0_rgba(0,0,0,0.12)]">
              Where every
              <br />
              game{" "}
              <span className="relative inline-block align-middle -rotate-3 px-[0.18em] pb-[0.04em] text-white" style={{ background: PINK }}>
                finds
              </span>
              <br />a friend
            </h1>
            <p className="hf2-in hf2-d3 mt-6 max-w-xl font-suisse text-[16px] md:text-[18px] leading-[1.6] text-black/80">
              Hệ thống phòng máy Hi Friends Gaming: cấu hình mạnh, không gian đẹp và một cộng đồng game thủ luôn chào đón bạn.
            </p>
            <div className="hf2-in hf2-d4 mt-8 flex flex-wrap gap-3">
              <Link href="/he-thong-2f" className={btn}>
                Tìm chi nhánh <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link href="/doi-tac" className={btnLight}>
                Hợp tác nhượng quyền
              </Link>
            </div>
          </div>

          {/* Cụm ảnh bồng bềnh */}
          <div className="hf2-in hf2-d3 relative h-[340px] sm:h-[420px] lg:h-[520px]">
            <div className="hf2-float absolute right-0 top-0 w-[78%] rotate-3 border-[6px] border-white bg-white shadow-[0_20px_40px_-20px_rgba(0,0,0,0.5)]">
              <img
                src="/images/branches/hi-friends-gaming-tinh-lo-10-vip-zone-dong-khach.webp"
                alt="Khu VIP Zone đông khách tại Hi Friends Gaming Tỉnh Lộ 10"
                className="no-round block w-full aspect-[4/3] object-cover"
              />
            </div>
            <div className="hf2-float-b absolute left-0 bottom-0 w-[58%] -rotate-3 border-[6px] border-white bg-white shadow-[0_20px_40px_-20px_rgba(0,0,0,0.5)]">
              <img
                src="/images/branches/hi-friends-gaming-song-hanh-khong-gian.webp"
                alt="Không gian Hi Friends Gaming Song Hành"
                className="no-round block w-full aspect-[4/3] object-cover"
              />
            </div>
            {/* Nhãn dán xoay */}
            <div
              className="absolute left-[30%] top-[40%] -rotate-[8deg] px-4 py-2 font-druk font-black uppercase text-white text-[18px] md:text-[24px] leading-none border-[3px] border-black"
              style={{ background: PINK }}
            >
              Better
              <br />
              Together
            </div>
          </div>
        </div>

        {/* Dãy băng chéo đè lên chân hero */}
        <div className="hf2-ribbons absolute inset-x-0 bottom-0 translate-y-1/2 z-20 [overflow-x:clip]">
          <div className="relative">
            <div className="absolute inset-x-0 top-1/2 -translate-y-1/2">
              <Ribbon bg="#000" color="#fff" reverse rot="rotate-2" />
            </div>
            <Ribbon bg={PINK} color="#fff" rot="-rotate-2" />
          </div>
        </div>
      </section>

      {/* ================= TRẢI NGHIỆM ================= */}
      <section className="bg-white pt-28 md:pt-36 pb-16 md:pb-24">
        <div className={container}>
          <div className="grid lg:grid-cols-[1fr_380px] gap-6 lg:gap-12 items-end">
            <Reveal>
              <HL a="Trải nghiệm" b="Dành cho bạn" size="lg" />
            </Reveal>
            <Reveal delay={120}>
              <p className="font-suisse text-[16px] leading-[1.6] text-black/70">
                Mỗi chi nhánh Hi Friends có những khu chơi riêng cho từng kiểu game thủ, từ thi đấu FPS đến chơi cùng người thương.
              </p>
              <Link href="/he-thong-2f" className={`${btn} mt-4`}>
                Xem tất cả
              </Link>
            </Reveal>
          </div>

          <div className="grid md:grid-cols-3 gap-5 md:gap-6 mt-10 md:mt-14">
            {EXPERIENCES.map((e, i) => (
              <Reveal key={e.title} delay={i * 110}>
                <Link
                  href="/he-thong-2f"
                  className={`hf2-card group flex flex-col h-full p-5 md:p-6 ${e.highlight ? "bg-[#23c3f3]" : "bg-neutral-100"}`}
                >
                  <h3 className="font-druk font-black uppercase text-black text-[20px] md:text-[24px] leading-[1.05] text-center">{e.title}</h3>
                  <p className="font-suisse text-[14px] leading-[1.55] text-black/70 text-center mt-2 min-h-[44px]">{e.desc}</p>
                  <div className="mt-5 bg-black p-2">
                    <div className="relative overflow-hidden aspect-[16/10]">
                      <img src={e.img} alt={e.alt} loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
                    </div>
                    <span className="flex items-center justify-center gap-1.5 pt-2.5 pb-1 font-druk-wide font-bold uppercase text-[11px] tracking-[0.1em] text-white">
                      Xem chi nhánh <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ================= 4 CHI NHÁNH (nền tối) ================= */}
      <section data-header-theme="dark" className="relative bg-black overflow-hidden py-16 md:py-24">
        <img
          src="/images/sao-hong-hf.png"
          alt=""
          aria-hidden="true"
          className="hf2-spin pointer-events-none absolute -left-32 bottom-0 w-[380px] opacity-[0.12] select-none"
        />
        <div className={`${container} relative`}>
          <div className="grid lg:grid-cols-[1fr_auto] gap-6 items-end">
            <Reveal>
              <HL a="Hệ thống" b="4 chi nhánh" size="lg" />
            </Reveal>
            <Reveal delay={120}>
              <p className="font-suisse text-[16px] text-white/70 max-w-sm">
                Từ Tân Bình đến Bình Tân, luôn có một Hi Friends gần bạn.{" "}
                <span className="inline-block px-1.5 font-bold text-black" style={{ background: CYAN }}>
                  Chọn điểm hẹn ngay
                </span>
              </p>
            </Reveal>
          </div>

          <div className="grid sm:grid-cols-2 gap-5 md:gap-6 mt-10 md:mt-14">
            {stores.map((s, i) => {
              const st = CARD_STYLES[i % CARD_STYLES.length];
              const min = getMinPrice(s);
              return (
                <Reveal key={s.slug} delay={(i % 2) * 120}>
                  <div className={`hf2-card relative h-full p-6 md:p-8 pt-9 md:pt-10 ${st.box}`}>
                    <span
                      className="absolute -top-3 right-5 rotate-3 px-3 py-1.5 font-druk font-black uppercase text-white text-[13px] md:text-[15px] leading-none border-2 border-black"
                      style={{ background: st.tag }}
                    >
                      {s.capacity ? `${s.capacity} máy` : `Từ ${s.opened}`}
                    </span>
                    <h3 className="font-druk font-black uppercase text-[24px] md:text-[30px] leading-[1.02]">{s.shortName}</h3>
                    <p className={`font-suisse text-[14px] md:text-[15px] mt-3 relative pl-5 ${st.sub}`}>
                      <MapPin className="w-3.5 h-3.5 absolute left-0 top-[3px]" aria-hidden="true" />
                      {s.address}
                    </p>
                    <p className={`font-suisse text-[14px] md:text-[15px] mt-2 ${st.sub}`}>
                      <strong className="font-bold uppercase">Signature:</strong> {s.signature}
                    </p>
                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                      <Link
                        href={`/he-thong-2f/${s.slug}`}
                        className="inline-flex items-center gap-2 rounded-none bg-black text-white border-2 border-black px-4 py-2.5 font-druk-wide font-bold uppercase text-[11px] md:text-[12px] tracking-[0.08em] transition-colors hover:bg-white hover:text-black"
                      >
                        Xem chi nhánh <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                      </Link>
                      {Number.isFinite(min) && (
                        <span className="font-druk-wide font-bold uppercase text-[12px] tracking-[0.06em]">
                          Từ {min.toLocaleString("vi-VN")}đ/giờ
                        </span>
                      )}
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= ĐỐI TÁC (dải xanh) ================= */}
      <section className="bg-[#23c3f3] py-10 md:py-14 overflow-hidden">
        <p className="text-center font-druk-wide font-bold uppercase text-[11px] md:text-[12px] tracking-[0.18em] text-black/70">
          Đồng hành cùng các thương hiệu
        </p>
        <div className="mt-6 [overflow-x:clip]">
          <div className="hf2-logos flex w-max items-center">
            {[0, 1, 2].map((k) => (
              <div key={k} className="flex shrink-0 items-center" aria-hidden={k > 0}>
                {LOGOS.map((l) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={l.file + k}
                    src={`/images/logodoitac/${l.file}`}
                    alt={k === 0 ? l.name : ""}
                    loading="lazy"
                    className="object-contain h-8 md:h-10 w-auto mx-6 md:mx-10 grayscale brightness-0 opacity-80"
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= TUYÊN NGÔN LỚN ================= */}
      <section className="bg-white py-16 md:py-24">
        <div className={container}>
          <Reveal>
            <p className="font-druk font-black uppercase text-black text-center leading-[1.25] text-[26px] sm:text-[36px] md:text-[48px] lg:text-[58px]">
              Hi Friends{" "}
              <span className="inline-flex align-middle text-[0.8em]">
                <Star color={PINK} rot="-rotate-[12deg]" />
              </span>{" "}
              kết nối{" "}
              <span className="inline-block align-middle w-[2.2em] h-[0.95em] overflow-hidden -rotate-2 border-[3px] border-black">
                <img src="/images/esport/hi-friends-fco-media-day.webp" alt="" aria-hidden="true" className="w-full h-full object-cover" />
              </span>{" "}
              những người
              <br className="hidden md:block" /> có chung{" "}
              <span className="inline-block -rotate-2 px-[0.2em] text-white" style={{ background: CYAN }}>
                đam mê
              </span>{" "}
              gaming{" "}
              <span className="inline-block align-middle w-[2.2em] h-[0.95em] overflow-hidden rotate-2 border-[3px] border-black">
                <img src="/images/branches/hi-friends-gaming-to-hieu-vach-led-v2.webp" alt="" aria-hidden="true" className="w-full h-full object-cover" />
              </span>
            </p>
          </Reveal>
        </div>
      </section>

      {/* ================= KHOẢNH KHẮC ================= */}
      <section className="bg-white">
        <div className={`${container} pb-8 md:pb-10`}>
          <Reveal>
            <HL a="Khoảnh khắc" b="Hi Friends" />
          </Reveal>
        </div>
        <GallerySection />
      </section>

      {/* ================= TIN TỨC ================= */}
      {latestNews.length > 0 && (
        <section className="bg-neutral-100 py-16 md:py-24">
          <div className={container}>
            <div className="flex flex-wrap items-end justify-between gap-5">
              <Reveal>
                <HL a="Tin tức" b="Mới nhất" />
              </Reveal>
              <Reveal delay={100}>
                <Link href="/tin-tuc" className={btn}>
                  Xem tất cả
                </Link>
              </Reveal>
            </div>
            <div className="grid md:grid-cols-3 gap-5 md:gap-6 mt-10 md:mt-12">
              {latestNews.map((n, i) => (
                <Reveal key={n.id} delay={i * 110}>
                  <Link href={articleHref(n)} className="hf2-card group flex flex-col h-full bg-white">
                    <div className="relative overflow-hidden aspect-video bg-black">
                      <img src={n.image} alt={n.imageAlt} loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
                      <span
                        className="absolute left-3 top-3 px-2.5 py-1 font-druk-wide font-bold uppercase text-[10px] tracking-[0.1em] text-white"
                        style={{ background: i % 2 ? PINK : CYAN }}
                      >
                        {n.category}
                      </span>
                    </div>
                    <div className="p-5 flex flex-col flex-1">
                      <h3 className="font-suisse font-bold text-[17px] leading-[1.35] text-black group-hover:text-[#e92a90] transition-colors">
                        {n.cardTitle}
                      </h3>
                      <time dateTime={n.date} className="mt-auto pt-4 font-suisse text-[12px] text-black/50">
                        {formatDate(n.date)}
                      </time>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================= VÌ SAO CHỌN ================= */}
      <section className="bg-white py-16 md:py-24">
        <div className={container}>
          <Reveal>
            <HL a="Vì sao chọn" b="Hi Friends" center endStar />
          </Reveal>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6 mt-12 md:mt-14">
            {REASONS.map((r, i) => (
              <Reveal key={r.n} delay={i * 100}>
                <div className="hf2-card relative h-full border-2 border-black bg-white p-6 pt-10">
                  <span
                    className={`absolute -top-5 right-5 ${i % 2 ? "rotate-6" : "-rotate-6"} w-12 h-12 flex items-center justify-center font-druk font-black text-white text-[18px] border-2 border-black`}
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
            <div className="mt-14 md:mt-16 bg-black text-white p-7 md:p-10 grid md:grid-cols-[1fr_auto] gap-6 items-center">
              <div>
                <p className="font-druk font-black uppercase text-[24px] md:text-[34px] leading-[1.05]">
                  Ghé Hi Friends{" "}
                  <span className="inline-block -rotate-2 px-[0.2em]" style={{ background: PINK }}>
                    hôm nay
                  </span>
                </p>
                <p className="font-suisse text-[15px] text-white/70 mt-3">Gọi hotline để giữ máy hoặc hỏi về ưu đãi Double Day X2 giá trị nạp.</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <a href={`tel:${HOTLINE.replace(/\D/g, "")}`} className={btn.replace("bg-black", "bg-[#23c3f3]").replace("hover:bg-[#23c3f3]", "hover:bg-white hover:text-black")}>
                  Gọi {HOTLINE}
                </a>
                <Link href="/he-thong-2f" className="inline-flex items-center justify-center rounded-none border-2 border-white text-white px-5 py-[10px] font-druk-wide font-bold uppercase text-[12px] md:text-[13px] tracking-[0.08em] transition-colors hover:bg-white hover:text-black">
                  Xem bảng giá
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
