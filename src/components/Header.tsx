"use client";

import { Star } from "@/components/BranchFeature";
import { CYAN, PINK } from "@/components/BranchInfo";
import { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { SHOW_ONLINE_STORE } from "@/lib/features";

const leftLinks = [
  { label: "About Us", href: "/gioi-thieu" },
  { label: "Hệ Thống HF", href: "/he-thong-2f" },
  // Cửa hàng online: bật/tắt bằng SHOW_ONLINE_STORE trong src/lib/features.ts
  ...(SHOW_ONLINE_STORE ? [{ label: "Cửa Hàng ONLINE", href: "/cua-hang" }] : []),
];

const rightLinks = [
  { label: "ESPORT", href: "/esport" },
  { label: "Tin Tức", href: "/tin-tuc" },
  { label: "Hợp Tác Nhượng Quyền", href: "/doi-tac" },
];

// 26/11/2026: menu và số hotline lấy từ trang admin (mục Menu, Thông tin website); thiếu thì dùng mặc định trong code
export default function Header({ transparent, links, hotline = "0906268202", hotlineDisplay = "090 6268 202" }: { transparent?: boolean; links?: { label: string; href: string }[]; hotline?: string; hotlineDisplay?: string }) {
  const navLinks = links ?? [...leftLinks, ...rightLinks];
  const hlCut = hotlineDisplay.lastIndexOf(" ");
  const hlA = hlCut > 0 ? hotlineDisplay.slice(0, hlCut) : hotlineDisplay;
  const hlB = hlCut > 0 ? hotlineDisplay.slice(hlCut + 1) : "";
  const telHref = `tel:${hotline.replace(/[^\d+]/g, "")}`;
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeTheme, setActiveTheme] = useState<"dark" | "light">("light");
  const pathname = usePathname();


  // Auto-transparent if on homepage and prop not explicitly set
  const isHomepage = pathname === "/";
  const useTransparent = transparent ?? isHomepage;

  // Scroll listener: track scroll state + detect dark-header sections
  const prevScrolledRef = useRef(false);
  const prevThemeRef = useRef<"dark" | "light">("light");
  useEffect(() => {
    const handleScroll = () => {
      const hasScrolled = window.scrollY > 50;
      if (hasScrolled !== prevScrolledRef.current) {
        prevScrolledRef.current = hasScrolled;
        setScrolled(hasScrolled);
      }

      const darkSections = document.querySelectorAll('[data-header-theme="dark"]');
      let isOverDark = false;

      for (const section of darkSections) {
        const rect = section.getBoundingClientRect();
        // Section overlaps the header area (top 80px of viewport)
        if (rect.top < 80 && rect.bottom > 0) {
          isOverDark = true;
          break;
        }
      }

      const newTheme = isOverDark ? "dark" : "light";
      if (newTheme !== prevThemeRef.current) {
        prevThemeRef.current = newTheme;
        setActiveTheme(newTheme);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll(); // initial check
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Determine header style (giống DirtyCoins):
  //   - Dark/colored section → transparent bg + white text + mix-blend-difference
  //   - White/light section → solid white bg + black text
  // 11/11/2026: header luôn nền trắng chữ đen cho dễ đọc trên mọi nền (theo PDF thiết kế).
  // Muốn quay lại kiểu trong suốt cũ: đặt HEADER_TRANSPARENT_ON_DARK = true.
  const HEADER_TRANSPARENT_ON_DARK = false;
  const isDarkTheme = HEADER_TRANSPARENT_ON_DARK && ((useTransparent && !scrolled) || activeTheme === "dark");
  const textColor = isDarkTheme ? "text-white" : "text-black";
  // Nền tối mờ dần thay cho mix-blend-difference: blend làm chữ trắng thành đỏ trên hero cyan,
  // và đổi màu nút hotline/vạch hồng (lỗi chủ thương hiệu báo 11/11/2026).
  const bgClass = isDarkTheme
    ? "bg-gradient-to-b from-black/60 via-black/30 to-transparent [text-shadow:0_1px_3px_rgba(0,0,0,0.45)]"
    : "bg-white/80 backdrop-blur-md"; // 20/11/2026: một lớp nền trắng mờ duy nhất trên thanh bên trong, dùng cho cả 2 dạng
  const compact = scrolled && !menuOpen;

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  return (
    <>
      <header
        className={`${
          useTransparent ? "fixed" : "sticky"
        } top-[var(--hf-notice-h,0px)] left-0 right-0 z-50 h-[72px] lg:h-[80px] pointer-events-none ${textColor}`}
      >
        {/* Cuộn xuống: thanh menu thu gọn thành thanh nổi bo tròn, nền trắng mờ (20/11/2026) */}
        <div
          className={`pointer-events-auto flex items-center relative mx-auto border ${bgClass} transition-all duration-500 ease-[cubic-bezier(.16,1,.3,1)] ${
            compact
              ? "mt-2 lg:mt-[10px] h-[56px] lg:h-[60px] w-[calc(100%-24px)] max-w-[1180px] rounded-[40px] border-black/10 shadow-[0_12px_32px_-14px_rgba(0,0,0,0.4)] px-5 lg:px-7"
              : "mt-0 h-[72px] lg:h-[80px] w-full max-w-[100vw] rounded-none border-transparent shadow-none px-5 md:px-8 lg:px-16"
          }`}
        >
          {/* Mobile hamburger */}
          <button
            className={`flex lg:hidden mr-6 shrink-0 ${
              isDarkTheme ? "text-white" : "text-black"
            }`}
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M0 6H24" /><path d="M0 12H24" /><path d="M0 18H24" />
            </svg>
          </button>

          {/* Logo: ngoài cùng bên trái (20/11/2026) */}
          <a href="/" aria-label="Hi Friends Gaming - về trang chủ" style={{ transform: isDarkTheme ? "scale(1.6)" : "scale(1)", willChange: "transform" }} className={`flex items-center justify-center lg:justify-start flex-1 min-w-0 transition-transform duration-700 ease-in-out select-none hf-logo-link`}>
            <style>{`
              @keyframes hfMarkIn{0%{opacity:0;transform:translate(-50%,-50%) scale(0.3) rotate(-12deg)}
                60%{opacity:1;transform:translate(-50%,-50%) scale(1.12) rotate(3deg)}
                100%{opacity:1;transform:translate(-50%,-50%) scale(1) rotate(0)}}
              /* Menu header: gạch chân hồng/xanh chạy ra khi rê chuột, nhấn thì lún nhẹ, trang đang xem giữ gạch chân */
              .hf-nav-link{position:relative;display:inline-block;padding-bottom:4px;transition:color .3s ease, transform .15s ease}
              .hf-nav-link::after{content:"";position:absolute;left:50%;bottom:0;height:2px;width:0;transform:translateX(-50%);
                background:linear-gradient(90deg,#e92a90 0 50%,#23c3f3 50% 100%);transition:width .3s cubic-bezier(.4,0,.2,1), height .15s ease}
              .hf-nav-link:hover::after,.hf-nav-link.is-current::after{width:100%}
              .hf-nav-link:active{transform:translateY(1px) scale(.95)}
              .hf-nav-link:active::after{height:3px}
              .hf-nav-link:focus-visible{outline:none}
              .hf-nav-link:focus-visible::after{width:100%}
              /* 20/11/2026: bỏ gạch chân xanh hồng theo yêu cầu, trang đang xem chỉ đậm màu chữ */
              .hf-nav-link::after{display:none}
              .hf-nav-link.is-current{color:#000}
              .hf-nav-link:focus-visible{text-decoration:underline;text-underline-offset:4px}
              .hf-logo-word{transition:opacity .28s ease, transform .35s cubic-bezier(.4,0,.2,1), filter .28s ease}
              /* Rê chuột vào logo chữ: logo chữ thu lại, logo mark EF bật lên (bỏ chuột ra thì trở lại) */
              @media (hover:hover){
                .hf-logo-link:hover .hf-logo-word{opacity:0;transform:scale(.6);filter:blur(3px)}
                .hf-logo-link:hover .hf-logo-mark{animation:hfMarkIn .5s cubic-bezier(.34,1.56,.64,1) forwards}
              }
              .hf-logo-mark{position:absolute;left:50%;top:50%;opacity:0;transform:translate(-50%,-50%) scale(.3);
                transition:opacity .25s ease, transform .3s ease;pointer-events:none}
            `}</style>
            <span className="hf-logo-box relative inline-flex items-center justify-center">
              {/* Logo chữ HI FRIENDS (file ảnh, đổi ngày 13/11/2026) */}
              <img
                src={isDarkTheme ? "/images/logo-hi-friends-trang.png" : "/images/logo-hi-friends-den.png"}
                alt="Hi Friends Gaming"
                width={1459}
                height={137}
                className="hf-logo-word block w-auto max-w-full"
                style={{ height: "clamp(14px, 1.3vw, 24px)" }}
              />
              {/* Logo mark EF gốc: hiện lên khi rê chuột vào logo chữ */}
              <img
                src="/images/logo-mark-hi-friends.png"
                alt=""
                aria-hidden="true"
                width={640}
                height={307}
                className="hf-logo-mark block max-w-none"
                style={{ height: "clamp(26px, 2.4vw, 42px)", width: "clamp(54px, 5vw, 88px)", zIndex: 2 }}
              />
            </span>
          </a>

          {/* Desktop: toàn bộ menu gom vào giữa, luôn đứng yên chính giữa màn hình kể cả khi thanh thu gọn (20/11/2026) */}
          <nav className="hidden lg:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 items-center justify-center gap-4 xl:gap-8">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className={`hf-nav-link ${pathname?.startsWith(link.href) ? "is-current" : ""} font-body text-[11px] xl:text-[12px] font-extrabold tracking-[0.03em] transition-colors duration-300 uppercase whitespace-nowrap ${
                  isDarkTheme ? "text-white/80 hover:text-white" : "text-black/70 hover:text-black"
                }`}
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Desktop: hotline ngoài cùng bên phải */}
          <div className="hidden lg:flex items-center justify-end flex-1">
            {/* Nút hotline kiểu headline (19/11/2026): sao xanh + khung xanh + khung hồng, có chuyển động khi rê chuột */}
            <a
              href={telHref}
              aria-label={`Gọi hotline ${hotlineDisplay}`}
              className="hf-hl hf-hl-hotline inline-flex items-center gap-1.5 font-druk font-black text-white text-[12px] xl:text-[14px] leading-none whitespace-nowrap select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#23c3f3]"
            >
              <Star color={CYAN} rot="rotate-[8deg]" />
              <span className="hf-hl-box relative inline-block px-[0.45em] pt-[0.4em] pb-[0.32em] -rotate-2" style={{ background: CYAN }}>{hlA}</span>
              {hlB && <span className="hf-hl-box relative inline-block px-[0.45em] pt-[0.4em] pb-[0.32em] rotate-3" style={{ background: PINK }}>{hlB}</span>}
            </a>
          </div>

          {/* Mobile: phone button */}
          <a
            href={telHref}
            aria-label={`Gọi hotline ${hotlineDisplay}`}
            className="hf-hl hf-hl-hotline flex lg:hidden ml-auto shrink-0 items-center gap-1 font-druk font-black text-white text-[11px] leading-none whitespace-nowrap select-none"
          >
            <Star color={CYAN} rot="rotate-[8deg]" />
            <span className="hf-hl-box relative inline-block px-[0.45em] pt-[0.4em] pb-[0.32em] -rotate-2" style={{ background: CYAN }}>{hlA}</span>
            {hlB && <span className="hf-hl-box relative inline-block px-[0.45em] pt-[0.4em] pb-[0.32em] rotate-3" style={{ background: PINK }}>{hlB}</span>}
          </a>
        </div>
      </header>

      {/* Mobile Fullscreen Menu */}
      <div
        className={`fixed inset-0 z-[60] bg-white transition-all duration-500 ${
          menuOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      >
        <div className="flex items-center justify-between px-5 h-[72px] lg:h-[80px] border-b border-neutral-200">
          <img
            src="/images/LogoHF.png"
            alt="Hi Friends"
            className="h-10 w-auto"
          />
          <button onClick={() => setMenuOpen(false)} className="text-black" aria-label="Close menu">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M18 6L6 18" /><path d="M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="overflow-y-auto h-[calc(100%-72px)] lg:h-[calc(100%-80px)] pb-20 px-5 py-8">
          <div className="space-y-1">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="font-body block text-5xl text-black hover:text-black/30 transition-colors py-2 uppercase leading-[1.15] tracking-[-0.02em] font-bold"
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </a>
            ))}
          </div>
          <div className="mt-10">
            <a
              href={telHref}
              className="font-druk-wide block text-center bg-black text-white text-sm tracking-[0.15em] px-4 py-3 w-full uppercase"
            >
              {hotlineDisplay}
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
