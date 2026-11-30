"use client";

import { SHOW_ONLINE_STORE } from "@/lib/features";
import { DEFAULT_MENU, type FooterColumn } from "@/lib/site-types";

// 26/11/2026: các cột link, danh sách chi nhánh và dòng bản quyền lấy từ trang admin (Menu, Chi nhánh, Thông tin website).
// Thiếu dữ liệu thì dùng đúng nội dung cũ trong code.
const linkCls = "font-suisse text-[13px] leading-[18px] text-black hover:text-black/60 transition-colors duration-300";

export default function Footer({
  columns = DEFAULT_MENU.footer,
  branchNames = ["HF SONG HÀNH", "HF TÔ HIỆU", "HF HỒNG LẠC"],
  copyright = "© 2026 Hi Friends. Bản quyền thuộc về Hi Friends",
}: {
  columns?: FooterColumn[];
  branchNames?: string[];
  copyright?: string;
}) {
  return (
    <footer className="relative bg-white text-black overflow-hidden"
      style={{ backgroundImage: "url('/images/2f-blur-ro.webp')", backgroundSize: "contain", backgroundPosition: "center 45%", backgroundRepeat: "no-repeat" }}>
      {/* Main Footer */}
      <div className="relative z-10 px-5 md:px-8 lg:px-16 pt-8 md:pt-12 pb-6 md:pb-8 max-w-7xl mx-auto min-h-[750px] flex flex-col justify-between">
        <div className="flex flex-col md:flex-row justify-between gap-8 md:gap-0">
          {columns.map((col, ci) => (
            <div key={ci}>
              <h4 className="font-druk-wide text-[11px] tracking-[0.15em] text-black font-bold mb-5 uppercase">{col.title}</h4>
              <ul className="space-y-2.5">
                {col.links.filter((l) => !l.hidden).map((l, li) => (
                  <li key={li}>
                    <a href={l.href || "#"} className={`${linkCls} ${ci === 0 ? "font-bold" : ""}`}>{l.label}</a>
                  </li>
                ))}
                {/* Cửa hàng online: bật/tắt bằng SHOW_ONLINE_STORE trong src/lib/features.ts */}
                {ci === 0 && SHOW_ONLINE_STORE && (
                  <li><a href="/cua-hang" className={`${linkCls} font-bold`}>Cửa Hàng ONLINE</a></li>
                )}
              </ul>
            </div>
          ))}
        </div>

        {/* CHI NHÁNH */}
        <div className="mb-8 md:mb-10 mt-48 md:mt-64">
          <h4 className="font-druk-wide text-[11px] tracking-[0.15em] text-black font-bold mb-4 uppercase">
            CHI NHÁNH
          </h4>
          <div className="flex flex-col gap-2">
            {branchNames.map((n) => (
              <p key={n} className="font-druk-wide text-[10px] tracking-[0.1em] text-black/50 uppercase">{n}</p>
            ))}
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between pt-6 md:pt-8 border-t border-white/10 gap-4 mt-10">
          <div className="font-suisse text-[12px] text-black/60">{copyright}</div>
        </div>
      </div>
    </footer>
  );
}
