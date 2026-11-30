"use client";

import { flushSync } from "react-dom";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowLeft, Bold, ExternalLink, Heading2, Heading3, HelpCircle, Image as ImageIcon, Italic, Link2, List, ListOrdered, Quote, Table,
} from "lucide-react";
import type { Article } from "@/data/news";
import { articleHref } from "@/data/news-utils";
import { slugify } from "@/lib/slug";
import Markdown from "@/components/news/Markdown";
import { api, postStatus, STATUS_LABEL, todayVN, type MediaItem, type PostDraft, type StoreMode } from "./api";
import type { Toast } from "./AdminShell";
import MediaLibrary, { uploadFiles } from "./MediaLibrary";
import { STATUS_STYLE } from "./PostList";

const EMPTY: PostDraft = {
  ref: "",
  section: "tin-tuc",
  order: 100,
  published: false,
  featured: false,
  slug: "",
  category: "Tin tức",
  title: "",
  cardTitle: "",
  seoTitle: "",
  desc: "",
  keywords: "",
  image: "",
  imageAlt: "",
  links: "",
  date: todayVN(),
  body: "",
};

type View = "write" | "preview" | "split";

export default function PostEditor({
  id,
  onError,
  notify,
  onMode,
}: {
  id: number | "new";
  onError: (e: unknown) => void;
  notify: Toast;
  onMode: (m: StoreMode) => void;
}) {
  const [post, setPost] = useState<PostDraft | null>(id === "new" ? { ...EMPTY, date: todayVN() } : null);
  const [saved, setSaved] = useState<string>(id === "new" ? JSON.stringify(EMPTY) : "");
  const [slugTouched, setSlugTouched] = useState(id !== "new");
  const [busy, setBusy] = useState(false);
  // Màn hình nhỏ mặc định chỉ khung soạn; màn hình rộng xem song song
  const [view, setView] = useState<View>(() => (typeof window !== "undefined" && window.innerWidth < 1100 ? "write" : "split"));
  const [picker, setPicker] = useState<null | "cover" | "body">(null);
  const [uploading, setUploading] = useState(0);
  const area = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    api.posts().then((r) => onMode(r.mode)).catch(() => {});
    if (id === "new") return;
    api
      .post(id)
      .then(({ post }) => {
        setPost(post);
        setSaved(JSON.stringify(post));
      })
      .catch(onError);
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const dirty = post !== null && JSON.stringify(post) !== saved;

  // Nhắc khi rời trang mà chưa lưu
  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  const set = useCallback(<K extends keyof PostDraft>(k: K, v: PostDraft[K]) => setPost((p) => (p ? { ...p, [k]: v } : p)), []);

  const save = useCallback(
    async (publish?: boolean) => {
      if (!post || busy) return;
      if (!post.title.trim()) return notify("Bài viết cần có tiêu đề.", "error");
      const body: PostDraft = { ...post, published: publish ?? post.published, slug: post.slug || slugify(post.title) };
      setBusy(true);
      try {
        const { post: out } = id === "new" ? await api.create(body) : await api.update(id, body);
        setPost(out);
        setSaved(JSON.stringify(out));
        const st = postStatus(out);
        notify(st === "live" ? "Đã lưu, bài đang hiện trên web" : st === "scheduled" ? "Đã lưu, bài sẽ tự hiện vào ngày đăng" : "Đã lưu bản nháp");
        if (id === "new") window.location.assign(`#/bai-viet/${out.id}`);
      } catch (e) {
        onError(e);
      } finally {
        setBusy(false);
      }
    },
    [post, busy, id, notify, onError],
  );

  // Ctrl/Cmd + S để lưu
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        save();
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [save]);

  if (!post) return <p className="py-16 text-center text-black/40">Đang mở bài…</p>;

  // ===== Thanh công cụ soạn thảo =====
  function edit(fn: (sel: string, before: string) => { text: string; select?: [number, number] }, block = false) {
    const ta = area.current;
    if (!ta || !post) return;
    const { selectionStart: s, selectionEnd: e, value } = ta;
    let start = s;
    let end = e;
    if (block) {
      start = value.lastIndexOf("\n", s - 1) + 1;
      const nl = value.indexOf("\n", e);
      end = nl === -1 ? value.length : nl;
    }
    const { text, select } = fn(value.slice(start, end), value.slice(0, start));
    const next = value.slice(0, start) + text + value.slice(end);
    // Cập nhật ngay rồi đặt con trỏ, để chữ gõ tiếp theo không bị lọt ra ngoài
    flushSync(() => set("body", next));
    ta.focus();
    const [a, b] = select ?? [text.length, text.length];
    ta.setSelectionRange(start + a, start + b);
  }
  const wrap = (mark: string, placeholder: string) =>
    edit((sel) => {
      const t = sel || placeholder;
      return { text: `${mark}${t}${mark}`, select: [mark.length, mark.length + t.length] };
    });
  const prefix = (p: string | ((i: number) => string)) =>
    edit((sel) => {
      const lines = (sel || "").split("\n");
      const text = lines.map((l, i) => (typeof p === "string" ? p : p(i)) + l.replace(/^(#{2,3} |[-*] |\d+[.)] |> )/, "")).join("\n");
      return { text };
    }, true);
  const insertBlock = (snippet: string) =>
    edit((_sel, before) => {
      const lead = before.length === 0 || before.endsWith("\n\n") ? "" : before.endsWith("\n") ? "\n" : "\n\n";
      return { text: `${lead}${snippet}\n\n` };
    });
  const insertImage = (it: { url: string }, alt = "") => insertBlock(`![${alt || post.title}](${it.url})`);

  function runTool(key: ToolKey) {
    switch (key) {
      case "h2": return prefix("## ");
      case "h3": return prefix("### ");
      case "bold": return wrap("**", "chữ đậm");
      case "italic": return wrap("*", "chữ nghiêng");
      case "link": {
        const url = window.prompt("Dán link (VD: /he-thong-2f/hong-lac hoặc https://…)");
        if (!url) return;
        return edit((sel) => {
          const t = sel || "chữ hiển thị";
          return { text: `[${t}](${url.trim()})`, select: [1, 1 + t.length] };
        });
      }
      case "ul": return prefix("- ");
      case "ol": return prefix((i) => `${i + 1}. `);
      case "quote": return prefix("> ");
      case "table": return insertBlock("| Hạng mục | Chi tiết |\n| --- | --- |\n| Dòng 1 | Nội dung |\n| Dòng 2 | Nội dung |");
      case "faq": return insertBlock("## Câu hỏi thường gặp\n\n### Câu hỏi 1?\n\nTrả lời câu 1.\n\n### Câu hỏi 2?\n\nTrả lời câu 2.");
      case "image": return setPicker("body");
    }
  }

  async function dropUpload(files: FileList) {
    const list = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (!list.length) return false;
    setUploading((n) => n + list.length);
    await uploadFiles(
      list,
      (it) => {
        setUploading((n) => n - 1);
        insertImage(it);
      },
      (e) => {
        setUploading((n) => n - 1);
        onError(e);
      },
    );
    return true;
  }

  const status = postStatus(post);
  const liveHref = post.slug ? articleHref({ section: post.section, slug: post.slug }) : "";
  const isNew = id === "new";

  return (
    <div>
      {/* Thanh trên: quay lại + trạng thái + nút lưu */}
      <div className="flex flex-wrap items-center gap-3 mb-5">
        <a
          href="#/"
          onClick={(e) => {
            if (dirty && !window.confirm("Bài có thay đổi chưa lưu. Vẫn quay lại danh sách?")) e.preventDefault();
          }}
          className="flex items-center gap-1.5 text-black/55 hover:text-black font-semibold"
        >
          <ArrowLeft className="w-4 h-4" /> Danh sách bài
        </a>
        <span className={`px-1.5 py-0.5 text-[12px] font-semibold ${STATUS_STYLE[status]}`}>{isNew ? "Bài mới" : STATUS_LABEL[status]}</span>
        {dirty && <span className="text-[12px] text-[#b45309]">● Chưa lưu</span>}
        <div className="ml-auto flex items-center gap-2">
          {!isNew && status === "live" && (
            <a href={liveHref} target="_blank" rel="noopener" className="hidden sm:flex items-center gap-1.5 h-10 px-3 border border-black/15 bg-white hover:bg-black/5 font-semibold">
              <ExternalLink className="w-4 h-4" strokeWidth={1.75} /> Xem bài
            </a>
          )}
          {post.published ? (
            <button type="button" disabled={busy} onClick={() => save(false)} className="h-10 px-3 border border-black/15 bg-white hover:bg-black/5 font-semibold disabled:opacity-50">
              Chuyển về nháp
            </button>
          ) : (
            <button type="button" disabled={busy} onClick={() => save(false)} className="h-10 px-3 border border-black/15 bg-white hover:bg-black/5 font-semibold disabled:opacity-50">
              Lưu nháp
            </button>
          )}
          <button type="button" disabled={busy} onClick={() => save(true)} className="h-10 px-4 bg-[#e92a90] text-white font-bold hover:bg-[#d01f7f] disabled:opacity-50">
            {busy ? "Đang lưu…" : post.published ? "Cập nhật" : post.date > todayVN() ? "Hẹn đăng" : "Đăng bài"}
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-[minmax(0,1fr)_340px] gap-5 items-start">
        {/* ===== Cột chính ===== */}
        <div className="min-w-0 space-y-4">
          <div className="bg-white border border-black/10 p-4 md:p-5">
            <textarea
              value={post.title}
              onChange={(e) => {
                const title = e.target.value.replace(/\n/g, " ");
                setPost((p) => (p ? { ...p, title, slug: slugTouched ? p.slug : slugify(title) } : p));
              }}
              rows={2}
              placeholder="Tiêu đề bài viết"
              className="w-full resize-none text-[22px] md:text-[26px] font-extrabold leading-tight outline-none placeholder:text-black/25"
            />
            <div className="mt-2 flex items-center gap-1 text-[13px] text-black/50 min-w-0">
              <span className="shrink-0">hifriends.vn/{post.section}/</span>
              <input
                value={post.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  set("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"));
                }}
                onBlur={() => set("slug", slugify(post.slug || post.title))}
                placeholder="duong-dan-bai-viet"
                className="min-w-0 flex-1 h-8 px-2 border border-black/10 outline-none focus:border-[#23c3f3] text-black"
              />
            </div>
          </div>

          <div className="bg-white border border-black/10">
            {/* Thanh công cụ + chế độ xem */}
            <div className="flex flex-wrap items-center gap-1 border-b border-black/10 px-2 py-1.5 sticky top-14 bg-white z-10">
              {TOOLS.map((t) => (
                <button
                  key={t.label}
                  type="button"
                  title={t.label}
                  aria-label={t.label}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    if (view === "preview") setView("write");
                    runTool(t.key);
                  }}
                  className="w-9 h-9 flex items-center justify-center text-black/65 hover:bg-black/5 hover:text-black"
                >
                  <t.icon className="w-[18px] h-[18px]" strokeWidth={1.75} />
                </button>
              ))}
              <div className="ml-auto flex border border-black/15">
                {(
                  [
                    ["write", "Soạn"],
                    ["split", "Song song"],
                    ["preview", "Xem trước"],
                  ] as [View, string][]
                ).map(([k, label]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setView(k)}
                    className={`px-3 h-8 text-[13px] font-semibold ${k === "split" ? "hidden xl:block" : ""} ${view === k ? "bg-black text-white" : "text-black/60 hover:bg-black/5"}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className={view === "split" ? "grid xl:grid-cols-2 divide-x divide-black/10" : ""}>
              {view !== "preview" && (
                <div className="relative">
                  <textarea
                    ref={area}
                    value={post.body}
                    onChange={(e) => set("body", e.target.value)}
                    onDrop={async (e) => {
                      if (e.dataTransfer.files.length) {
                        e.preventDefault();
                        await dropUpload(e.dataTransfer.files);
                      }
                    }}
                    onPaste={async (e) => {
                      if (e.clipboardData.files.length && (await dropUpload(e.clipboardData.files))) e.preventDefault();
                    }}
                    spellCheck={false}
                    placeholder={"Viết nội dung bài ở đây.\n\nMẹo: dùng thanh công cụ phía trên để thêm tiêu đề mục, chữ đậm, bảng, ảnh…\nKéo thả hoặc dán ảnh thẳng vào đây để chèn ảnh."}
                    className="block w-full min-h-[560px] h-[70vh] p-4 md:p-5 resize-y outline-none font-mono text-[13.5px] leading-[1.75] placeholder:font-body placeholder:text-black/30"
                  />
                  {uploading > 0 && <div className="absolute bottom-3 right-3 bg-black text-white text-[12px] px-2 py-1">Đang tải {uploading} ảnh…</div>}
                </div>
              )}
              {view !== "write" && (
                <div className="p-4 md:p-6 h-[70vh] min-h-[560px] overflow-y-auto">
                  <p className="text-[11px] uppercase tracking-[0.1em] text-black/35 mb-3">Xem trước nội dung</p>
                  <p className="font-bold text-[24px] md:text-[28px] leading-tight mb-6">{post.title || "Tiêu đề bài viết"}</p>
                  {post.body.trim() ? <Markdown source={post.body} /> : <p className="text-black/35">Chưa có nội dung.</p>}
                </div>
              )}
            </div>
          </div>
          <MarkdownHelp />
        </div>

        {/* ===== Cột phải ===== */}
        <aside className="space-y-4">
          <Box title="Đăng bài">
            <Field label="Ngày đăng" hint={post.published && post.date > todayVN() ? "Ngày trong tương lai: bài tự hiện lên web vào ngày này." : "Chọn ngày sau hôm nay để hẹn ngày đăng."}>
              <input type="date" value={post.date} onChange={(e) => set("date", e.target.value)} className={input} />
            </Field>
            <Field label="Chuyên mục">
              <select
                value={post.section}
                onChange={(e) => {
                  const section = e.target.value as Article["section"];
                  setPost((p) => (p ? { ...p, section, category: p.category === "Tin tức" || p.category === "Esport" ? (section === "esport" ? "Esport" : "Tin tức") : p.category } : p));
                }}
                className={input}
              >
                <option value="tin-tuc">Tin tức</option>
                <option value="esport">Esport</option>
              </select>
            </Field>
            <Field label="Nhãn trên thẻ bài" hint="VD: Sự kiện, Ưu đãi, Chi nhánh, Kiến thức">
              <input value={post.category} onChange={(e) => set("category", e.target.value)} className={input} />
            </Field>
            {post.section === "tin-tuc" && (
              <label className="flex items-start gap-2 cursor-pointer">
                <input type="checkbox" checked={Boolean(post.featured)} onChange={(e) => set("featured", e.target.checked)} className="mt-0.5 w-4 h-4 accent-[#e92a90]" />
                <span>
                  <b>Tin nổi bật</b>
                  <span className="block text-[12px] text-black/45">Đưa lên khối Tin nổi bật đầu trang /tin-tuc (hiện tối đa 3 bài).</span>
                </span>
              </label>
            )}
            <Field label="Thứ tự hiển thị" hint="Số nhỏ đứng trước trong chuyên mục.">
              <input type="number" value={post.order} onChange={(e) => set("order", Number(e.target.value))} className={input} />
            </Field>
          </Box>

          <Box title="Ảnh đại diện">
            <button type="button" onClick={() => setPicker("cover")} className="block w-full aspect-video bg-[#fafafa] border border-dashed border-black/20 overflow-hidden hover:border-[#23c3f3]">
              {post.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={post.image} alt="" className="w-full h-full object-cover" />
              ) : (
                <span className="text-black/40 text-[13px]">Bấm để chọn hoặc tải ảnh lên</span>
              )}
            </button>
            <Field label="Link ảnh" hint="Chọn từ thư viện, hoặc dán /images/… có sẵn của web.">
              <input value={post.image} onChange={(e) => set("image", e.target.value)} className={input} />
            </Field>
            <Field label="Mô tả ảnh (alt)" hint="Giúp Google hiểu ảnh, nên ghi rõ nội dung ảnh.">
              <input value={post.imageAlt} onChange={(e) => set("imageAlt", e.target.value)} className={input} />
            </Field>
          </Box>

          <Box title="Thẻ bài & SEO">
            <Field label="Tiêu đề trên thẻ bài" hint="Bỏ trống = dùng tiêu đề bài.">
              <input value={post.cardTitle} onChange={(e) => set("cardTitle", e.target.value)} placeholder={post.title} className={input} />
            </Field>
            <Field label="Tiêu đề SEO" count={[(post.seoTitle || post.title).length, 60]}>
              <input value={post.seoTitle} onChange={(e) => set("seoTitle", e.target.value)} placeholder={post.title} className={input} />
            </Field>
            <Field label="Mô tả SEO" count={[post.desc.length, 160]}>
              <textarea value={post.desc} onChange={(e) => set("desc", e.target.value)} rows={4} className={`${input} h-auto py-2 resize-y`} />
            </Field>
            <Field label="Từ khoá" hint="Cách nhau bằng dấu phẩy.">
              <input value={post.keywords} onChange={(e) => set("keywords", e.target.value)} className={input} />
            </Field>
            <div className="border border-black/10 p-3 bg-[#fafafa]">
              <p className="text-[11px] uppercase tracking-[0.1em] text-black/35 mb-1.5">Xem trước trên Google</p>
              <p className="text-[12px] text-[#4d5156] truncate">hifriends.vn › {post.section} › {post.slug || "…"}</p>
              <p className="text-[16px] leading-snug text-[#1a0dab] line-clamp-2">{post.seoTitle || post.title || "Tiêu đề bài viết"}</p>
              <p className="text-[12.5px] leading-snug text-[#4d5156] line-clamp-3 mt-0.5">{post.desc || "Mô tả ngắn của bài sẽ hiện ở đây."}</p>
            </div>
          </Box>

          <Box title="Liên kết nội bộ">
            <Field label="Trang liên quan" hint={'Hiện ở cuối bài. VD: /he-thong-2f/song-hanh, /esport, bài Esport 1'}>
              <textarea value={post.links} onChange={(e) => set("links", e.target.value)} rows={2} className={`${input} h-auto py-2 resize-y`} />
            </Field>
          </Box>
        </aside>
      </div>

      {picker && (
        <MediaLibrary
          onError={onError}
          notify={notify}
          onClose={() => setPicker(null)}
          onPick={(it: MediaItem) => {
            if (picker === "cover") {
              setPost((p) => (p ? { ...p, image: it.url, imageAlt: p.imageAlt || p.title } : p));
            } else {
              if (view === "preview") setView("write");
              requestAnimationFrame(() => insertImage(it));
            }
            setPicker(null);
          }}
        />
      )}
    </div>
  );
}

type ToolKey = "h2" | "h3" | "bold" | "italic" | "link" | "ul" | "ol" | "quote" | "table" | "faq" | "image";
const TOOLS: { key: ToolKey; icon: typeof Bold; label: string }[] = [
  { key: "h2", icon: Heading2, label: "Tiêu đề mục (H2)" },
  { key: "h3", icon: Heading3, label: "Tiêu đề nhỏ (H3)" },
  { key: "bold", icon: Bold, label: "Chữ đậm" },
  { key: "italic", icon: Italic, label: "Chữ nghiêng" },
  { key: "link", icon: Link2, label: "Chèn liên kết" },
  { key: "ul", icon: List, label: "Danh sách chấm" },
  { key: "ol", icon: ListOrdered, label: "Danh sách số" },
  { key: "quote", icon: Quote, label: "Trích dẫn" },
  { key: "table", icon: Table, label: "Chèn bảng" },
  { key: "faq", icon: HelpCircle, label: "Chèn mục Câu hỏi thường gặp" },
  { key: "image", icon: ImageIcon, label: "Chèn ảnh vào bài" },
];

const input = "w-full h-10 px-3 bg-white border border-black/15 outline-none focus:border-[#23c3f3]";

function Box({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="bg-white border border-black/10">
      <h2 className="px-4 h-11 flex items-center border-b border-black/10 font-extrabold uppercase text-[12.5px] tracking-[0.06em]">{title}</h2>
      <div className="p-4 space-y-4">{children}</div>
    </section>
  );
}

function Field({ label, hint, count, children }: { label: string; hint?: string; count?: [number, number]; children: ReactNode }) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between text-[12px] font-semibold text-black/65 mb-1.5">
        {label}
        {count && <span className={`font-normal ${count[0] > count[1] ? "text-[#c81e1e]" : "text-black/35"}`}>{count[0]}/{count[1]}</span>}
      </span>
      {children}
      {hint && <span className="block text-[12px] text-black/45 mt-1">{hint}</span>}
    </label>
  );
}

function MarkdownHelp() {
  return (
    <details className="bg-white border border-black/10 text-[13px]">
      <summary className="px-4 h-11 flex items-center cursor-pointer font-semibold text-black/65">Cách viết nội dung (bấm để xem)</summary>
      <div className="px-4 pb-4 grid sm:grid-cols-2 gap-x-8 gap-y-1.5 text-black/70">
        <p><code className="bg-black/5 px-1">## Tiêu đề mục</code> → tiêu đề xanh có đánh số, tự vào mục lục</p>
        <p><code className="bg-black/5 px-1">### Tiêu đề nhỏ</code> → tiêu đề phụ</p>
        <p><code className="bg-black/5 px-1">**chữ đậm**</code>, <code className="bg-black/5 px-1">*nghiêng*</code></p>
        <p><code className="bg-black/5 px-1">[chữ](/lien-he)</code> → liên kết</p>
        <p><code className="bg-black/5 px-1">- ý</code> danh sách chấm, <code className="bg-black/5 px-1">1. ý</code> danh sách số</p>
        <p><code className="bg-black/5 px-1">| a | b |</code> → bảng có tiêu đề cột kiểu headline</p>
        <p>Mục <b>## Câu hỏi thường gặp</b> với các <b>### câu hỏi</b> → bảng hỏi đáp + dữ liệu FAQ cho Google</p>
        <p><code className="bg-black/5 px-1">### 2024: Mốc</code> + đoạn văn (từ 2 mốc) → dòng thời gian</p>
        <p>Cách 1 dòng trống giữa các đoạn. <code className="bg-black/5 px-1">[ĐIỀN: …]</code> sẽ được ẩn trên web.</p>
      </div>
    </details>
  );
}
