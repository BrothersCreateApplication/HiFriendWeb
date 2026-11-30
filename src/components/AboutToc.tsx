"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";

// Mục lục trang Giới thiệu với micro-interaction cùng kiểu slogan "Kết nối đam mê":
// - Cuộn tới: đường kẻ trên chạy ra, từng dòng trượt vào xen kẽ trái/phải (chạy lại mỗi lần cuộn tới)
// - Rê chuột: dòng nhích sang phải, số chuyển xanh, chữ chuyển hồng, vạch hồng/xanh chạy dưới dòng, mũi tên nảy xuống
// - Bấm: dòng lún xuống, mũi tên xoay nửa vòng rồi cuộn mượt tới mục
const PINK = "#e92a90";
const CYAN = "#23c3f3";

export default function AboutToc({ items }: { items: { id: string; label: string }[] }) {
  const ref = useRef<HTMLElement>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.intersectionRatio >= 0.25) setOn(true);
        else if (!e.isIntersecting) setOn(false);
      },
      { threshold: [0, 0.25] }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <>
      <style>{`
        @keyframes tocLine{from{transform:scaleX(0)}to{transform:scaleX(1)}}
        @keyframes tocL{from{opacity:0;transform:translateX(-6%)}to{opacity:1;transform:none}}
        @keyframes tocR{from{opacity:0;transform:translateX(6%)}to{opacity:1;transform:none}}
        .toc-top{height:2px;background:#000;transform-origin:left;transform:scaleX(0)}
        .toc.is-on .toc-top{animation:tocLine .7s cubic-bezier(.22,1,.36,1) both}
        .toc-row{opacity:0}
        .toc.is-on .toc-row{animation:.7s cubic-bezier(.34,1.35,.64,1) both}
        .toc.is-on .toc-row:nth-child(odd){animation-name:tocL}
        .toc.is-on .toc-row:nth-child(even){animation-name:tocR}
        .toc-a{position:relative;display:flex;align-items:center;-webkit-tap-highlight-color:transparent;
          transition:transform .18s ease}
        .toc-in{display:flex;align-items:center;flex:1;transition:transform .45s cubic-bezier(.34,1.56,.64,1)}
        .toc-num,.toc-label{transition:color .25s}
        .toc-bar{position:absolute;left:0;bottom:-1px;height:3px;width:100%;transform:scaleX(0);transform-origin:left;
          background:linear-gradient(90deg,${PINK} 0 50%,${CYAN} 50% 100%);transition:transform .45s cubic-bezier(.22,1,.36,1)}
        .toc-chev{transition:transform .45s cubic-bezier(.34,1.56,.64,1),color .25s}
        @media (hover:hover){
          .toc-a:hover .toc-in{transform:translateX(10px)}
          .toc-a:hover .toc-num{color:${CYAN}}
          .toc-a:hover .toc-label{color:${PINK}}
          .toc-a:hover .toc-bar{transform:scaleX(1)}
          .toc-a:hover .toc-chev{transform:translateY(3px);color:${PINK}}
        }
        .toc-a:active{transform:scale(.985) translateY(1px)}
        .toc-a:active .toc-chev{transform:rotate(180deg);transition-duration:.25s}
        .toc-a:focus-visible{outline:2px solid ${CYAN};outline-offset:2px}
        @media (prefers-reduced-motion: reduce) and (max-width: 0px){
          .toc-top,.toc-row{opacity:1;transform:none}.toc.is-on .toc-top,.toc.is-on .toc-row{animation:none}
          .toc-in,.toc-bar,.toc-chev,.toc-a{transition:none}
        }
      `}</style>
      <nav ref={ref} aria-label="Mục lục trang" className={`toc max-w-[960px] mx-auto mt-10 md:mt-12 ${on ? "is-on" : ""}`}>
        <div className="toc-top" aria-hidden="true" />
        <ol>
          {items.map((item, i) => (
            <li key={item.id} className="toc-row border-b border-black/30" style={{ animationDelay: `${0.12 + i * 0.08}s` }}>
              <a
                href={`#${item.id}`}
                onClick={(e) => {
                  const target = document.getElementById(item.id);
                  if (!target) return;
                  e.preventDefault();
                  // Chờ mũi tên xoay xong một chút rồi cuộn mượt tới mục
                  setTimeout(() => {
                    target.scrollIntoView({ behavior: "smooth", block: "start" });
                    history.replaceState(null, "", `#${item.id}`);
                  }, 180);
                }}
                className="toc-a py-4 md:py-5"
              >
                <span className="toc-in gap-6 md:gap-10">
                  <span className="toc-num font-suisse text-[14px] md:text-[15px] text-black/60 w-6">{String(i + 1).padStart(2, "0")}</span>
                  <span className="toc-label flex-1 font-druk-wide text-[13px] md:text-[15px] font-bold uppercase tracking-[0.04em] text-black">
                    {item.label}
                  </span>
                </span>
                <ChevronDown className="toc-chev w-5 h-5 text-black/70 ml-4" aria-hidden="true" />
                <span className="toc-bar" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}
