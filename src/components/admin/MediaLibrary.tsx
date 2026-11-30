"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, Trash2, Upload, X } from "lucide-react";
import { api, formatSize, type MediaItem } from "./api";
import type { Toast } from "./AdminShell";

// Thư viện ảnh: tải ảnh lên (tự nén sang .webp), xoá, chép link. Dùng ở tab "Thư viện ảnh" và làm hộp chọn ảnh trong trình soạn bài.

export async function uploadFiles(files: FileList | File[], onEach: (item: MediaItem) => void, onError: (e: unknown) => void) {
  for (const f of Array.from(files)) {
    try {
      onEach((await api.upload(f)).item);
    } catch (e) {
      onError(e);
    }
  }
}

export default function MediaLibrary({
  onError,
  notify,
  onPick,
  onClose,
}: {
  onError: (e: unknown) => void;
  notify: Toast;
  /** Có onPick = chế độ chọn ảnh (hộp thoại) */
  onPick?: (item: MediaItem) => void;
  onClose?: () => void;
}) {
  const [items, setItems] = useState<MediaItem[] | null>(null);
  const [busy, setBusy] = useState(0);
  const [drag, setDrag] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    api.media().then((r) => setItems(r.items)).catch((e) => {
      setItems([]);
      onError(e);
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function add(files: FileList | File[]) {
    const list = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (!list.length) return;
    setBusy((n) => n + list.length);
    await uploadFiles(
      list,
      (item) => {
        setItems((cur) => [item, ...(cur ?? [])]);
        setBusy((n) => n - 1);
      },
      (e) => {
        setBusy((n) => n - 1);
        onError(e);
      },
    );
    notify(list.length > 1 ? `Đã tải lên ${list.length} ảnh` : "Đã tải ảnh lên");
  }

  async function remove(it: MediaItem) {
    if (!window.confirm(`Xoá hẳn ảnh "${it.name}"?\nBài nào đang dùng ảnh này sẽ bị mất ảnh.`)) return;
    try {
      await api.removeMedia(it.name);
      setItems((cur) => cur?.filter((x) => x.name !== it.name) ?? null);
      notify("Đã xoá ảnh");
    } catch (e) {
      onError(e);
    }
  }

  const picker = Boolean(onPick);
  // Lọc: tất cả / ảnh tải lên / ảnh có sẵn của web, và tìm theo tên hoặc thư mục
  const [tab, setTab] = useState<"all" | "upload" | "source">("all");
  const [q, setQ] = useState("");
  const fq = q.trim().toLowerCase();
  const shown = (items ?? []).filter((it) =>
    (tab === "all" || (tab === "source" ? it.source : !it.source)) &&
    (!fq || `${it.name} ${it.folder ?? ""}`.toLowerCase().includes(fq)),
  );
  const nUp = (items ?? []).filter((it) => !it.source).length;
  const nSrc = (items ?? []).length - nUp;

  const body = (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDrag(true);
      }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDrag(false);
        add(e.dataTransfer.files);
      }}
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          {picker && <h2 className="text-[17px] font-extrabold uppercase tracking-[0.02em]">Chọn ảnh</h2>}
          <p className="text-black/55 mt-0.5">Ảnh tải lên được tự nén sang .webp, giữ độ nét (rộng tối đa 2400px). Ảnh có sẵn của web chọn dùng được nhưng không xoá được.</p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => input.current?.click()} className="flex items-center gap-1.5 h-10 px-4 bg-[#23c3f3] text-white font-bold hover:bg-[#14b1e0]">
            <Upload className="w-4 h-4" strokeWidth={2} /> Tải ảnh lên
          </button>
          {onClose && (
            <button type="button" onClick={onClose} className="h-10 w-10 flex items-center justify-center border border-black/15 bg-white hover:bg-black/5" title="Đóng">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <input
          ref={input}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
          multiple
          hidden
          onChange={(e) => {
            if (e.target.files) add(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      <div className={`mt-4 border border-dashed px-4 py-5 text-center text-[13px] ${drag ? "border-[#23c3f3] bg-[#eefaff] text-[#0b6283]" : "border-black/20 text-black/45"}`}>
        {busy > 0 ? `Đang tải lên ${busy} ảnh…` : "Kéo thả ảnh vào đây để tải lên"}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {([["all", `Tất cả (${items?.length ?? 0})`], ["upload", `Ảnh tải lên (${nUp})`], ["source", `Ảnh có sẵn của web (${nSrc})`]] as const).map(([k, label]) => (
          <button key={k} type="button" aria-pressed={tab === k} onClick={() => setTab(k)}
            className={`h-8 px-3 border text-[12px] font-bold ${tab === k ? "bg-black text-white border-black" : "bg-white border-black/15 hover:border-black"}`}>{label}</button>
        ))}
        <label className="sr-only" htmlFor={picker ? "ml-q-pick" : "ml-q"}>Tìm ảnh</label>
        <input id={picker ? "ml-q-pick" : "ml-q"} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm theo tên ảnh, thư mục..." className="ml-auto h-8 w-[240px] max-w-full px-2 border border-black/20 bg-white outline-none focus:border-[#23c3f3]" />
      </div>

      {!items ? (
        <p className="py-12 text-center text-black/40">Đang tải thư viện…</p>
      ) : shown.length === 0 ? (
        <p className="py-12 text-center text-black/40">{tab === "upload" && !fq ? "Chưa có ảnh tải lên nào." : "Không có ảnh khớp bộ lọc."}</p>
      ) : (
        <ul className={`mt-4 grid gap-3 ${picker ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4" : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6"}`}>
          {shown.map((it) => (
            <li key={it.url} className="group bg-white border border-black/10">
              <button
                type="button"
                onClick={() => onPick?.(it)}
                className={`relative block w-full aspect-[4/3] bg-[#fafafa] overflow-hidden ${picker ? "cursor-pointer" : "cursor-default"}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={it.url} alt="" loading="lazy" className="w-full h-full object-cover" />
                {picker && (
                  <span className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/40 text-white opacity-0 group-hover:opacity-100 font-bold">
                    <Check className="w-5 h-5 mr-1" /> Chọn ảnh này
                  </span>
                )}
              </button>
              <div className="flex items-center gap-1 px-2 py-1.5">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12px]" title={it.url}>{it.name}</p>
                  <p className="text-[11px] text-black/50">{formatSize(it.size)}{it.source ? ` · có sẵn (${it.folder})` : " · tải lên"}</p>
                </div>
                <button
                  type="button"
                  title="Chép link ảnh"
                  className="p-1.5 text-black/45 hover:text-black"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(new URL(it.url, window.location.origin).href);
                      notify("Đã chép link ảnh");
                    } catch {
                      window.prompt("Link ảnh:", it.url);
                    }
                  }}
                >
                  <Copy className="w-3.5 h-3.5" strokeWidth={1.75} />
                </button>
                {!picker && !it.source && (
                  <button type="button" title="Xoá ảnh" className="p-1.5 text-black/45 hover:text-[#c81e1e]" onClick={() => remove(it)}>
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );

  if (!picker) return body;
  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-start md:items-center justify-center p-3 md:p-8" onClick={onClose}>
      <div className="w-full max-w-[960px] max-h-[90vh] overflow-y-auto bg-[#fafafa] p-5" onClick={(e) => e.stopPropagation()}>
        {body}
      </div>
    </div>
  );
}
