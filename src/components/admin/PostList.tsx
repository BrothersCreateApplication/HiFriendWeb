"use client";

import { useEffect, useMemo, useState } from "react";
import { Copy, ExternalLink, Pencil, Search, Star, Trash2 } from "lucide-react";
import type { Article } from "@/data/news";
import { articleHref, formatDate } from "@/data/news-utils";
import { api, postStatus, SECTION_LABEL, STATUS_LABEL, type PostStatus, type StoreMode } from "./api";
import type { Toast } from "./AdminShell";

type Filter = "all" | "tin-tuc" | "esport" | "draft";
const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "Tất cả" },
  { key: "tin-tuc", label: "Tin tức" },
  { key: "esport", label: "Esport" },
  { key: "draft", label: "Nháp & hẹn ngày" },
];

export const STATUS_STYLE: Record<PostStatus, string> = {
  live: "bg-[#e7f8ee] text-[#137a3d]",
  scheduled: "bg-[#eefaff] text-[#0b6283]",
  draft: "bg-black/[0.06] text-black/60",
};

export default function PostList({ onError, notify, onMode }: { onError: (e: unknown) => void; notify: Toast; onMode: (m: StoreMode) => void }) {
  const [posts, setPosts] = useState<Article[] | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [q, setQ] = useState("");

  const load = () =>
    api
      .posts()
      .then((r) => {
        setPosts(r.posts);
        onMode(r.mode);
      })
      .catch(onError);

  useEffect(() => {
    load();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const shown = useMemo(() => {
    if (!posts) return [];
    const needle = q.trim().toLowerCase();
    return posts
      .filter((p) => (filter === "all" ? true : filter === "draft" ? postStatus(p) !== "live" : p.section === filter))
      .filter((p) => !needle || `${p.title} ${p.cardTitle} ${p.slug} ${p.category}`.toLowerCase().includes(needle))
      .sort((a, b) => b.date.localeCompare(a.date) || a.section.localeCompare(b.section) || a.order - b.order);
  }, [posts, filter, q]);

  const counts = useMemo(() => {
    const c = { all: 0, "tin-tuc": 0, esport: 0, draft: 0 } as Record<Filter, number>;
    for (const p of posts ?? []) {
      c.all++;
      c[p.section]++;
      if (postStatus(p) !== "live") c.draft++;
    }
    return c;
  }, [posts]);

  async function duplicate(p: Article) {
    try {
      const { id: _id, ...rest } = p;
      void _id;
      const { post } = await api.create({ ...rest, title: `${p.title} (bản sao)`, cardTitle: `${p.cardTitle} (bản sao)`, slug: `${p.slug}-ban-sao`, published: false, ref: "" });
      notify("Đã tạo bản sao (đang là bản nháp)");
      window.location.assign(`#/bai-viet/${post.id}`);
    } catch (e) {
      onError(e);
    }
  }

  async function remove(p: Article) {
    if (!window.confirm(`Xoá hẳn bài "${p.cardTitle}"?\nBài sẽ biến mất khỏi web và không khôi phục được. Muốn ẩn tạm thì mở bài và chuyển sang "Bản nháp".`)) return;
    try {
      await api.remove(p.id);
      setPosts((list) => list?.filter((x) => x.id !== p.id) ?? null);
      notify("Đã xoá bài");
    } catch (e) {
      onError(e);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-black/60 mt-0.5">Bài lấy từ mã nguồn web, sửa ở đây là web cập nhật. Tin tức và Esport hiển thị ở /tin-tuc, /tin-tuc/esport và /esport.</p>
        </div>
        <label className="relative w-full sm:w-[300px]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-black/35" strokeWidth={1.75} />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Tìm theo tiêu đề, đường dẫn…"
            className="w-full h-10 pl-9 pr-3 bg-white border border-black/15 outline-none focus:border-[#23c3f3]"
          />
        </label>
      </div>

      <div className="mt-5 flex gap-1 border-b border-black/10 overflow-x-auto">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setFilter(f.key)}
            className={`px-3 h-10 whitespace-nowrap font-semibold border-b-2 -mb-px ${filter === f.key ? "border-[#23c3f3] text-black" : "border-transparent text-black/50 hover:text-black"}`}
          >
            {f.label} <span className="text-black/35 font-normal">({counts[f.key]})</span>
          </button>
        ))}
      </div>

      {!posts ? (
        <p className="py-16 text-center text-black/40">Đang tải bài viết…</p>
      ) : shown.length === 0 ? (
        <p className="py-16 text-center text-black/40">Không có bài nào.</p>
      ) : (
        <ul className="mt-4 bg-white border border-black/10 divide-y divide-black/10">
          {shown.map((p) => {
            const st = postStatus(p);
            return (
              <li key={p.id} className="flex items-center gap-3 md:gap-4 p-3 hover:bg-[#fafafa]">
                <a href={`#/bai-viet/${p.id}`} className="shrink-0 w-[88px] md:w-[120px] aspect-video bg-black/5 overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.image} alt="" loading="lazy" className="w-full h-full object-cover" />
                </a>
                <div className="min-w-0 flex-1">
                  <a href={`#/bai-viet/${p.id}`} className="font-bold leading-snug line-clamp-2 hover:text-[#e92a90]">
                    {p.featured && <Star className="inline w-3.5 h-3.5 mr-1 -mt-0.5 text-[#e92a90] fill-[#e92a90]" aria-label="Tin nổi bật" />}
                    {p.cardTitle}
                  </a>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-black/50">
                    <span className={`px-1.5 py-0.5 font-semibold ${STATUS_STYLE[st]}`}>{STATUS_LABEL[st]}</span>
                    <span>{SECTION_LABEL[p.section]} · {p.category}</span>
                    <span>{formatDate(p.date)}</span>
                    <span className="hidden lg:inline truncate max-w-[340px]">{articleHref(p)}</span>
                  </div>
                </div>
                <div className="flex items-center shrink-0 text-black/55">
                  <a href={`#/bai-viet/${p.id}`} title="Sửa" className="p-2 hover:text-black"><Pencil className="w-4 h-4" strokeWidth={1.75} /></a>
                  {st === "live" && (
                    <a href={articleHref(p)} target="_blank" rel="noopener" title="Xem trên web" className="p-2 hover:text-black hidden sm:block">
                      <ExternalLink className="w-4 h-4" strokeWidth={1.75} />
                    </a>
                  )}
                  <button type="button" onClick={() => duplicate(p)} title="Nhân bản" className="p-2 hover:text-black hidden sm:block"><Copy className="w-4 h-4" strokeWidth={1.75} /></button>
                  <button type="button" onClick={() => remove(p)} title="Xoá" className="p-2 hover:text-[#c81e1e]"><Trash2 className="w-4 h-4" strokeWidth={1.75} /></button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
