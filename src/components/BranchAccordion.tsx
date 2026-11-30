"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

// Mục lục chi nhánh dạng xổ xuống (17/11/2026): bấm vào mục nào thì mở chi nhánh đó ngay bên dưới,
// các mục khác tự đóng lại để trang gọn. Giữ nguyên micro-interaction của mục lục trang About Us.
const PINK = "#e92a90";
const CYAN = "#23c3f3";

export type AccordionItem = { id: string; label: string; content: ReactNode };

export default function BranchAccordion({ items }: { items: AccordionItem[] }) {
  const ref = useRef<HTMLElement>(null);
  const [on, setOn] = useState(false);
  const [open, setOpen] = useState<string | null>(null);

  // Cuộn tới thì chạy hiệu ứng vào (chạy lại mỗi lần cuộn tới)
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.intersectionRatio >= 0.15) setOn(true);
        else if (!e.isIntersecting) setOn(false);
      },
      { threshold: [0, 0.15] }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Vào trang bằng link có #slug thì mở sẵn chi nhánh đó
  useEffect(() => {
    let id = "";
    try {
      id = decodeURIComponent(location.hash.slice(1));
    } catch {
      return;
    }
    if (!id || !items.some((it) => it.id === id)) return;
    const timer = setTimeout(() => {
      setOpen(id);
      document.getElementById(`row-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 120);
    return () => clearTimeout(timer);
  }, [items]);

  const toggle = (id: string) => {
    const next = open === id ? null : id;
    setOpen(next);
    history.replaceState(null, "", next ? `#${next}` : location.pathname + location.search);
    if (next) {
      // Đợi mục cũ đóng xong rồi cuộn mượt tới mục vừa mở
      setTimeout(() => document.getElementById(`row-${next}`)?.scrollIntoView({ behavior: "smooth", block: "start" }), 380);
    }
  };

  return (
    <>
      <style>{`
        @keyframes tocLine{from{transform:scaleX(0)}to{transform:scaleX(1)}}
        @keyframes tocL{from{opacity:0;transform:translateX(-6%)}to{opacity:1;transform:none}}
        @keyframes tocR{from{opacity:0;transform:translateX(6%)}to{opacity:1;transform:none}}
        .acc-top{height:2px;background:#000;transform-origin:left;transform:scaleX(0)}
        .acc.is-on .acc-top{animation:tocLine .7s cubic-bezier(.22,1,.36,1) both}
        .acc-row{opacity:0}
        .acc.is-on .acc-row{animation:.7s cubic-bezier(.34,1.35,.64,1) both}
        .acc.is-on .acc-row:nth-child(odd){animation-name:tocL}
        .acc.is-on .acc-row:nth-child(even){animation-name:tocR}
        .acc-btn{position:relative;display:flex;align-items:center;width:100%;text-align:left;cursor:pointer;
          -webkit-tap-highlight-color:transparent;transition:transform .18s ease}
        .acc-in{display:flex;align-items:center;flex:1;transition:transform .45s cubic-bezier(.34,1.56,.64,1)}
        .acc-num,.acc-label{transition:color .25s}
        .acc-bar{position:absolute;left:0;bottom:-1px;height:3px;width:100%;transform:scaleX(0);transform-origin:left;
          background:linear-gradient(90deg,${PINK} 0 50%,${CYAN} 50% 100%);transition:transform .45s cubic-bezier(.22,1,.36,1)}
        .acc-chev{transition:transform .45s cubic-bezier(.34,1.56,.64,1),color .25s}
        @media (hover:hover){
          .acc-btn:hover .acc-in{transform:translateX(10px)}
          .acc-btn:hover .acc-num{color:${CYAN}}
          .acc-btn:hover .acc-label{color:${PINK}}
          .acc-btn:hover .acc-bar{transform:scaleX(1)}
          .acc-btn:hover .acc-chev{transform:translateY(3px);color:${PINK}}
        }
        .acc-btn:active{transform:scale(.985) translateY(1px)}
        .acc-btn:focus-visible{outline:2px solid ${CYAN};outline-offset:2px}
        /* Mục đang mở: số xanh, chữ hồng, vạch hiện, mũi tên lật lên */
        .acc-row.is-open .acc-num{color:${CYAN}}
        .acc-row.is-open .acc-label{color:${PINK}}
        .acc-row.is-open .acc-bar{transform:scaleX(1)}
        .acc-row.is-open .acc-chev,.acc-row.is-open .acc-btn:hover .acc-chev{transform:rotate(180deg);color:${PINK}}
        /* Khung nội dung xổ xuống mượt bằng grid-rows 0fr -> 1fr */
        .acc-panel{display:grid;grid-template-rows:0fr;transition:grid-template-rows .5s cubic-bezier(.22,1,.36,1)}
        .acc-row.is-open .acc-panel{grid-template-rows:1fr}
        .acc-panel>div{overflow:hidden;min-height:0}
        .acc-body{opacity:0;transform:translateY(-12px);transition:opacity .3s ease,transform .5s cubic-bezier(.22,1,.36,1)}
        .acc-row.is-open .acc-body{opacity:1;transform:none;transition-delay:.12s}
        @media (prefers-reduced-motion: reduce){
          .acc-top,.acc-row{opacity:1;transform:none}.acc.is-on .acc-top,.acc.is-on .acc-row{animation:none}
          .acc-in,.acc-bar,.acc-chev,.acc-btn,.acc-panel,.acc-body{transition:none}
        }
      `}</style>
      <nav ref={ref} aria-label="Danh sách chi nhánh" className={`acc max-w-[960px] mx-auto mt-10 md:mt-12 ${on ? "is-on" : ""}`}>
        <div className="acc-top" aria-hidden="true" />
        <ol>
          {items.map((item, i) => {
            const isOpen = open === item.id;
            return (
              <li
                key={item.id}
                id={`row-${item.id}`}
                className={`acc-row scroll-mt-28 border-b border-black/30 ${isOpen ? "is-open" : ""}`}
                style={{ animationDelay: `${0.12 + i * 0.08}s` }}
              >
                <h2>
                  <button
                    type="button"
                    className="acc-btn py-4 md:py-5"
                    aria-expanded={isOpen}
                    aria-controls={`panel-${item.id}`}
                    onClick={() => toggle(item.id)}
                  >
                    <span className="acc-in gap-6 md:gap-10">
                      <span className="acc-num font-suisse text-[14px] md:text-[15px] text-black/60 w-6">{String(i + 1).padStart(2, "0")}</span>
                      <span className="acc-label flex-1 font-druk-wide text-[13px] md:text-[15px] font-bold uppercase tracking-[0.04em] text-black">
                        {item.label}
                      </span>
                    </span>
                    <ChevronDown className="acc-chev w-5 h-5 text-black/70 ml-4" aria-hidden="true" />
                    <span className="acc-bar" aria-hidden="true" />
                  </button>
                </h2>
                <div id={`panel-${item.id}`} className="acc-panel" role="region" aria-label={item.label} inert={!isOpen}>
                  <div>
                    <div className="acc-body">{item.content}</div>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
