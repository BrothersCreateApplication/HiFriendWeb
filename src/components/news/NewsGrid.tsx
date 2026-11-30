"use client";

import { useState } from "react";
import { CYAN, PINK } from "@/components/BranchInfo";
import type { NewsItem } from "@/data/news";
import { ComingSoonCard, NewsCard } from "./NewsParts";

const PER_PAGE = 6;

/** Lưới 3×2 + phân trang dạng vạch cyan/hồng (trang 4). Thiếu bài thì bù thẻ "Sắp ra mắt" cho đủ hàng. */
export default function NewsGrid({ items }: { items: NewsItem[] }) {
  const [page, setPage] = useState(0);
  const pages = Math.max(1, Math.ceil(items.length / PER_PAGE));
  const shown = items.slice(page * PER_PAGE, page * PER_PAGE + PER_PAGE);
  const fillers = shown.length === 0 ? 3 : (3 - (shown.length % 3)) % 3;

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 lg:gap-x-9 gap-y-10 md:gap-y-14">
        {shown.map((item) => (
          <NewsCard key={item.id} item={item} />
        ))}
        {Array.from({ length: fillers }, (_, i) => (
          <div key={`f${i}`} className={i > 0 ? "hidden lg:block" : "hidden md:block"}>
            <ComingSoonCard />
          </div>
        ))}
      </div>

      {pages > 1 && (
        <div className="flex justify-center gap-4 mt-12 md:mt-16" role="group" aria-label="Phân trang">
          {Array.from({ length: pages }, (_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setPage(i)}
              aria-label={`Trang ${i + 1}`}
              aria-current={i === page ? "page" : undefined}
              className="h-[6px] w-14 transition-opacity"
              style={{ background: i % 2 === 1 ? PINK : CYAN, opacity: i === page ? 1 : 0.45 }}
            />
          ))}
        </div>
      )}
    </>
  );
}
