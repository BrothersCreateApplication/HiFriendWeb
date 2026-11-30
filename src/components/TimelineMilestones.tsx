"use client";

import { useState } from "react";
import ScrollReveal from "@/components/ScrollReveal";

// Mốc "Hành trình phát triển": rê chuột vào một mốc thì ô vuông trên đường kẻ biến thành logo mark "=F" (hồng/xanh),
// rời chuột thì trở lại ô vuông. Điện thoại (không có rê chuột) thì chạm vào mốc để bật/tắt.
const PINK = "#e92a90";
const CYAN = "#23c3f3";

export default function TimelineMilestones({ items }: { items: { date: string; branch: string }[] }) {
  const [active, setActive] = useState<number | null>(null);

  return (
    <>
      <style>{`
        .tl-btn{-webkit-tap-highlight-color:transparent}
        .tl-dot{transition:transform .45s cubic-bezier(.34,1.56,.64,1),opacity .25s}
        .tl-mark{opacity:0;transform:scale(.2) rotate(-25deg);transform-origin:left center;
          transition:transform .55s cubic-bezier(.34,1.56,.64,1),opacity .2s;pointer-events:none}
        .tl-btn.is-on .tl-dot{transform:scale(0) rotate(90deg);opacity:0}
        .tl-btn.is-on .tl-mark{opacity:1;transform:none}
        .tl-date{transition:color .25s}
        .tl-btn.is-on .tl-date{color:var(--tl-c)}
        @media (hover:hover){
          .tl-btn{cursor:default}
          .tl-btn:hover .tl-dot{transform:scale(0) rotate(90deg);opacity:0}
          .tl-btn:hover .tl-mark{opacity:1;transform:none}
          .tl-btn:hover .tl-date{color:var(--tl-c)}
        }
        .tl-btn:focus-visible{outline:2px solid ${CYAN};outline-offset:4px}
        @media (prefers-reduced-motion: reduce) and (max-width: 0px){.tl-dot,.tl-mark{transition:none}}
      `}</style>
      <ol className="mt-10 grid md:grid-cols-4 gap-0 md:gap-6 border-l-2 md:border-l-0 md:border-t-2 border-black/15">
        {items.map((m, i) => {
          const color = i % 2 === 0 ? PINK : CYAN;
          const on = active === i;
          return (
            <li key={m.date} className="relative">
              {/* Dùng div role="button" vì bên trong có khối div (ScrollReveal), thẻ <button> không được chứa div */}
              <div
                role="button"
                tabIndex={0}
                aria-pressed={on}
                onClick={() => {
                  // Máy có chuột đã dùng hover, chỉ điện thoại mới bật/tắt bằng chạm
                  if (!window.matchMedia("(hover: hover)").matches) setActive(on ? null : i);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setActive(on ? null : i);
                  }
                }}
                className={`tl-btn block w-full text-left select-none relative pl-6 md:pl-0 pb-8 md:pb-0 md:pt-6 cursor-pointer ${on ? "is-on" : ""}`}
                style={{ "--tl-c": color } as React.CSSProperties}
              >
                {/* Ô vuông mốc */}
                <span
                  className="tl-dot absolute -left-[7px] top-1 md:left-0 md:-top-[7px] w-3 h-3"
                  style={{ background: color }}
                  aria-hidden="true"
                />
                {/* Logo mark hiện khi bấm */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/logo-mark-hi-friends.png"
                  alt=""
                  aria-hidden="true"
                  className="tl-mark absolute -left-[7px] top-[2px] md:left-0 md:-top-[9px] h-[12px] md:h-[16px] w-auto"
                />
                <ScrollReveal variant="up" delay={100 * i} duration={500}>
                  <span className="tl-date block font-druk font-black text-[20px] text-black">{m.date}</span>
                  <span className="block font-druk-wide text-[15px] md:text-[16px] font-bold text-black uppercase tracking-[0.02em] mt-1">
                    {m.branch}
                  </span>
                </ScrollReveal>
              </div>
            </li>
          );
        })}
      </ol>
    </>
  );
}
