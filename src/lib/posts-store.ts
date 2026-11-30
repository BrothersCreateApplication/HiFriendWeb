import "server-only";

import { promises as fs } from "node:fs";
import path from "node:path";
import { cache } from "react";
import { articles as staticArticles } from "@/data/articles";
import type { Article, NewsSection } from "@/data/news";
import { getSupabase } from "@/lib/supabase";

// Kho bài viết cho trang admin (26/11/2026).
// Ba chế độ, tự chọn theo cấu hình:
//   - "supabase": có SUPABASE_URL + SUPABASE_SERVICE_KEY → đọc/ghi bảng `posts` và kho ảnh `media` trên Supabase (dùng khi web chạy trên Vercel).
//   - "file":     chưa có Supabase và web chạy trên máy/VPS → lưu ở thư mục content/ cạnh mã nguồn (posts.json + uploads/).
//   - "static":   chưa có Supabase mà chạy trên Vercel (ổ đĩa chỉ đọc) → chỉ hiện 18 bài có sẵn, admin xem được nhưng không lưu được.
// Bảng `posts` còn trống thì web vẫn dùng 18 bài có sẵn trong src/data/articles.ts.

export type StoreMode = "supabase" | "file" | "static";

export function storeMode(): StoreMode {
  if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_KEY) return "supabase";
  if (process.env.VERCEL) return "static";
  return "file";
}

const CONTENT_DIR = path.join(process.cwd(), "content");
const POSTS_FILE = path.join(CONTENT_DIR, "posts.json");
export const UPLOAD_DIR = path.join(CONTENT_DIR, "uploads");
export const MEDIA_BUCKET = "media";

/** Bản sao sạch của 18 bài có sẵn (không sửa vào mảng gốc). */
const seed = (): Article[] => staticArticles.map((a) => ({ ...a }));

/** Ngày hôm nay theo giờ Việt Nam, dạng YYYY-MM-DD. */
export function todayVN() {
  return new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10);
}

/** Bài hiện trên web: đã bật "Đăng" và tới ngày đăng (bài hẹn ngày tương lai tự hiện khi tới ngày). */
export const isLive = (a: Article, today = todayVN()) => a.published && a.date <= today;

// ===== Đọc =====

async function readFileStore(): Promise<Article[] | null> {
  try {
    return JSON.parse(await fs.readFile(POSTS_FILE, "utf8")) as Article[];
  } catch {
    return null;
  }
}

async function readSupabase(): Promise<Article[] | null> {
  const { data, error } = await getSupabase().from("posts").select("data").order("id");
  if (error) throw new Error(`Supabase: ${error.message}`);
  if (!data || data.length === 0) return null;
  return data.map((r) => r.data as Article);
}

/** Tất cả bài (cả nháp). Kho trống / lỗi đọc thì trả về 18 bài có sẵn. */
export async function listAllPosts(): Promise<{ posts: Article[]; source: "store" | "seed" }> {
  const mode = storeMode();
  let stored: Article[] | null = null;
  if (mode === "file") stored = await readFileStore();
  if (mode === "supabase") stored = await readSupabase();
  return stored ? { posts: stored, source: "store" } : { posts: seed(), source: "seed" };
}

/** Bài đang hiện trên web, dùng cho các trang công khai. Lỗi kết nối thì quay về 18 bài có sẵn để web không sập. */
export const getLivePosts = cache(async (): Promise<Article[]> => {
  try {
    const { posts } = await listAllPosts();
    const today = todayVN();
    return posts.filter((a) => isLive(a, today));
  } catch (e) {
    console.error("[posts] Không đọc được kho bài, dùng bài có sẵn:", e);
    return seed().filter((a) => a.published);
  }
});

export async function getLiveSection(section: NewsSection) {
  return (await getLivePosts()).filter((a) => a.section === section).sort((a, b) => a.order - b.order);
}

// ===== Ghi =====

export class StoreReadOnlyError extends Error {
  constructor() {
    super("Web đang chạy trên Vercel nhưng chưa kết nối Supabase nên chưa lưu được. Thêm SUPABASE_URL và SUPABASE_SERVICE_KEY trong Vercel rồi deploy lại.");
  }
}

async function writeAll(posts: Article[]) {
  const mode = storeMode();
  if (mode === "static") throw new StoreReadOnlyError();
  if (mode === "file") {
    await fs.mkdir(CONTENT_DIR, { recursive: true });
    const tmp = `${POSTS_FILE}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(posts, null, 2), "utf8");
    await fs.rename(tmp, POSTS_FILE);
  }
}

const toRow = (a: Article) => ({
  id: a.id,
  section: a.section,
  slug: a.slug,
  published: a.published,
  date: a.date,
  data: a,
  updated_at: new Date().toISOString(),
});

/** Lần ghi đầu tiên: chép 18 bài có sẵn vào kho để sửa tiếp trên đó. */
async function ensureSeeded(): Promise<Article[]> {
  const { posts, source } = await listAllPosts();
  if (source === "store") return posts;
  if (storeMode() === "supabase") {
    const { error } = await getSupabase().from("posts").upsert(posts.map(toRow));
    if (error) throw new Error(`Supabase: ${error.message}`);
  } else {
    await writeAll(posts);
  }
  return posts;
}

export async function savePost(a: Article): Promise<Article> {
  const posts = await ensureSeeded();
  if (storeMode() === "supabase") {
    const { error } = await getSupabase().from("posts").upsert(toRow(a));
    if (error) {
      if (/duplicate key|unique/i.test(error.message)) throw new Error("Đường dẫn (slug) này đã có bài khác dùng trong cùng chuyên mục.");
      throw new Error(`Supabase: ${error.message}`);
    }
    return a;
  }
  const i = posts.findIndex((p) => p.id === a.id);
  if (i >= 0) posts[i] = a;
  else posts.push(a);
  await writeAll(posts);
  return a;
}

export async function deletePost(id: number) {
  const posts = await ensureSeeded();
  if (storeMode() === "supabase") {
    const { error } = await getSupabase().from("posts").delete().eq("id", id);
    if (error) throw new Error(`Supabase: ${error.message}`);
    return;
  }
  await writeAll(posts.filter((p) => p.id !== id));
}

export async function nextPostId() {
  const { posts } = await listAllPosts();
  return Math.max(1000, ...posts.map((p) => p.id)) + 1;
}

// ===== Thư viện ảnh =====

/** source = ảnh có sẵn trong mã nguồn web (public/images): chỉ xem/chọn, không xoá để khỏi làm hỏng trang. */
export type MediaItem = { name: string; url: string; size: number; createdAt: string; source?: boolean; folder?: string };

const PUBLIC_IMAGES = path.join(process.cwd(), "public", "images");

/** Ảnh có sẵn của web (public/images và các thư mục con), dùng chung cho mọi chế độ lưu. */
async function listSourceImages(): Promise<MediaItem[]> {
  const out: MediaItem[] = [];
  async function walk(dir: string, rel: string) {
    let entries: import("node:fs").Dirent[];
    try {
      entries = await fs.readdir(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      const abs = path.join(dir, e.name);
      const r = rel ? `${rel}/${e.name}` : e.name;
      if (e.isDirectory()) await walk(abs, r);
      else if (/\.(webp|jpe?g|png|gif|avif|svg)$/i.test(e.name)) {
        const st = await fs.stat(abs);
        out.push({ name: e.name, url: `/images/${r.split("/").map(encodeURIComponent).join("/")}`, size: st.size, createdAt: st.mtime.toISOString(), source: true, folder: rel || "images" });
      }
    }
  }
  await walk(PUBLIC_IMAGES, "");
  return out.sort((a, b) => (a.folder ?? "").localeCompare(b.folder ?? "") || a.name.localeCompare(b.name));
}

export function mediaUrl(name: string) {
  if (storeMode() === "supabase") return getSupabase().storage.from(MEDIA_BUCKET).getPublicUrl(name).data.publicUrl;
  return `/uploads/${name}`;
}

/** Thư viện = ảnh tải lên (mới nhất trước) + ảnh có sẵn của web (26/11/2026, theo yêu cầu "lấy thẳng từ source web"). */
export async function listMedia(): Promise<MediaItem[]> {
  const [uploads, source] = await Promise.all([listUploads(), listSourceImages()]);
  return [...uploads, ...source];
}

async function listUploads(): Promise<MediaItem[]> {
  const mode = storeMode();
  if (mode === "supabase") {
    const { data, error } = await getSupabase().storage.from(MEDIA_BUCKET).list("", { limit: 1000, sortBy: { column: "created_at", order: "desc" } });
    if (error) throw new Error(`Supabase Storage: ${error.message}`);
    return (data ?? [])
      .filter((f) => f.name && !f.name.startsWith("."))
      .map((f) => ({ name: f.name, url: mediaUrl(f.name), size: Number(f.metadata?.size ?? 0), createdAt: f.created_at ?? "" }));
  }
  if (mode === "static") return [];
  try {
    const names = await fs.readdir(UPLOAD_DIR);
    const items = await Promise.all(
      names.filter((n) => /\.(webp|jpe?g|png|gif)$/i.test(n)).map(async (name) => {
        const st = await fs.stat(path.join(UPLOAD_DIR, name));
        return { name, url: mediaUrl(name), size: st.size, createdAt: st.mtime.toISOString() };
      }),
    );
    return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch {
    return [];
  }
}

export async function saveMedia(name: string, buf: Buffer, contentType: string): Promise<MediaItem> {
  const mode = storeMode();
  if (mode === "static") throw new StoreReadOnlyError();
  if (mode === "supabase") {
    const { error } = await getSupabase().storage.from(MEDIA_BUCKET).upload(name, buf, { contentType, cacheControl: "31536000", upsert: false });
    if (error) throw new Error(`Supabase Storage: ${error.message}`);
  } else {
    await fs.mkdir(UPLOAD_DIR, { recursive: true });
    await fs.writeFile(path.join(UPLOAD_DIR, name), buf);
  }
  return { name, url: mediaUrl(name), size: buf.length, createdAt: new Date().toISOString() };
}

export async function deleteMedia(name: string) {
  const mode = storeMode();
  if (mode === "static") throw new StoreReadOnlyError();
  if (mode === "supabase") {
    const { error } = await getSupabase().storage.from(MEDIA_BUCKET).remove([name]);
    if (error) throw new Error(`Supabase Storage: ${error.message}`);
    return;
  }
  await fs.rm(path.join(UPLOAD_DIR, name), { force: true });
}

/** Tên file an toàn: chỉ chữ thường không dấu, số, gạch nối. */
export const SAFE_MEDIA_NAME = /^[a-z0-9][a-z0-9-]{0,119}\.(webp|gif)$/;
