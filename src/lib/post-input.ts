import type { Article } from "@/data/news";
import { slugify } from "@/lib/slug";

// Làm sạch dữ liệu bài gửi lên từ trang admin trước khi lưu.

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const opt = (v: unknown, max: number) => str(v, max) || undefined;

export function normalizePost(input: Record<string, unknown>, id: number, base?: Article): { post?: Article; error?: string } {
  const title = str(input.title, 300);
  if (!title) return { error: "Bài viết cần có tiêu đề." };
  const section = input.section === "esport" ? "esport" : "tin-tuc";
  const slug = slugify(str(input.slug, 120) || title);
  if (!slug) return { error: "Đường dẫn (slug) không hợp lệ." };
  const date = str(input.date, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { error: "Ngày đăng không hợp lệ." };
  const image = str(input.image, 1000);
  if (image && !/^(\/|https:\/\/)/.test(image)) return { error: "Ảnh đại diện phải là ảnh trong thư viện hoặc link https." };
  const order = Number(input.order);

  const post: Article = {
    ...(base ?? {}),
    id,
    ref: str(input.ref, 60) || base?.ref || `Bài ${id}`,
    section,
    order: Number.isFinite(order) ? Math.round(order) : 100,
    published: input.published === true,
    featured: input.featured === true || undefined,
    slug,
    category: str(input.category, 60) || (section === "esport" ? "Esport" : "Tin tức"),
    title,
    cardTitle: str(input.cardTitle, 300) || title,
    seoTitle: str(input.seoTitle, 200) || title,
    desc: str(input.desc, 500),
    keywords: str(input.keywords, 500),
    image: image || "/images/section-1/hi-friends-gaming-center.webp",
    imageAlt: str(input.imageAlt, 300) || title,
    links: str(input.links, 1000),
    date,
    body: typeof input.body === "string" ? input.body.slice(0, 200_000) : "",
    draftNote: opt(input.draftNote, 500),
    internalNote: opt(input.internalNote, 2000),
  };
  if (!post.featured) delete post.featured;
  return { post };
}
