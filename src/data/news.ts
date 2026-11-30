// Bài viết hiển thị ở /tin-tuc, /esport và trang chi tiết /tin-tuc/[slug], /esport/[slug].
// Nội dung bài nằm ở ./articles.ts (sinh từ file "hi-friends-20-bai-seo.md").

import { articles } from "./articles";
import { articleHref, formatDate } from "./news-utils";

export type NewsSection = "tin-tuc" | "esport";

export interface Article {
  id: number;
  /** Mã bài trong file gốc, VD "Esport 1", "Tin tức 5" */
  ref: string;
  section: NewsSection;
  /** Thứ tự hiển thị trong chuyên mục (nhỏ trước) */
  order: number;
  /** false = bản nháp: ẩn khỏi danh sách và không mở được trang chi tiết */
  published: boolean;
  draftNote?: string;
  /** Tin tức: đưa vào khối "Tin nổi bật" */
  featured?: boolean;
  slug: string;
  /** Nhãn chuyên mục trên thẻ */
  category: string;
  /** H1 của trang chi tiết */
  title: string;
  /** Tiêu đề ngắn trên thẻ danh sách */
  cardTitle: string;
  seoTitle: string;
  desc: string;
  keywords: string;
  image: string;
  imageAlt: string;
  /** Ghi chú nội bộ: ảnh thật còn thiếu (không hiển thị) */
  imageNeeded?: string;
  imageHint?: string;
  internalNote?: string;
  /** "Liên kết nội bộ" gốc, VD "/he-thong-2f/song-hanh, bài Esport 1" */
  links: string;
  /** Ngày đăng ISO YYYY-MM-DD */
  date: string;
  body: string;
}

export type NewsItem = Article;

const byOrder = (a: Article, b: Article) => a.order - b.order;

export const allArticles = articles;
export const news = articles.filter((a) => a.published);
export const tinTucNews = news.filter((n) => n.section === "tin-tuc").sort(byOrder);
export const esportNews = news.filter((n) => n.section === "esport").sort(byOrder);

export { articleHref, formatDate };

/** Bản rút gọn cho thẻ ở client component (không gửi nội dung bài xuống trình duyệt). */
// Chỉ giữ trường cần cho thẻ; ghi chú nội bộ ([ĐIỀN], ảnh còn thiếu…) không lọt ra HTML.
export const cards = (list: Article[]): Article[] =>
  list.map((a) => ({
    id: a.id, ref: a.ref, section: a.section, order: a.order, published: a.published, featured: a.featured,
    slug: a.slug, category: a.category, title: a.title, cardTitle: a.cardTitle, seoTitle: a.seoTitle,
    desc: a.desc, keywords: "", image: a.image, imageAlt: a.imageAlt, links: "", date: a.date, body: "",
  }));
// Các hàm dưới nhận thêm danh sách bài (từ trang admin / Supabase); bỏ trống thì dùng 18 bài có sẵn trong code.
export const sectionNews = (list: Article[], section: NewsSection) => list.filter((n) => n.section === section).sort(byOrder);
export const getArticle = (section: NewsSection, slug: string, list: Article[] = news) =>
  list.find((n) => n.section === section && n.slug === slug) ?? null;
export const relatedArticles = (n: Article, max = 6, list: Article[] = news) =>
  list.filter((x) => x.section === n.section && x.id !== n.id).sort(byOrder).slice(0, max);

// ===== Liên kết nội bộ =====

const PAGE_LINKS: Record<string, string> = {
  "/he-thong-2f": "Hệ thống 4 chi nhánh Hi Friends Gaming",
  "/he-thong-2f/hong-lac": "Hi Friends Gaming Hồng Lạc",
  "/he-thong-2f/to-hieu": "Hi Friends Gaming Tô Hiệu",
  "/he-thong-2f/song-hanh": "Hi Friends Gaming Song Hành",
  "/he-thong-2f/tinh-lo-10": "Hi Friends Gaming Tỉnh Lộ 10",
  "/esport": "Đội Hi Friends FC Online",
  "/tin-tuc/esport": "Tin Esport",
  "/tin-tuc": "Tin tức – Sự kiện",
  "/gioi-thieu": "Về Hi Friends",
};

/** Chuyển dòng "Liên kết nội bộ" thành link thật; bỏ link tới bài nháp. */
export function internalLinks(a: Article, list: Article[] = news): { label: string; href: string }[] {
  const out: { label: string; href: string }[] = [];
  const add = (label: string, href: string) => {
    if (href !== articleHref(a) && !out.some((l) => l.href === href)) out.push({ label, href });
  };
  for (const part of a.links.split(",").map((s) => s.trim()).filter(Boolean)) {
    const ref = part.match(/^bài (Esport|Tin tức) (\d+)$/);
    if (ref) {
      const target = list.find((x) => x.ref === `${ref[1]} ${ref[2]}`);
      if (target) add(target.cardTitle, articleHref(target));
      continue;
    }
    if (/trang từng chi nhánh/.test(part)) {
      ["hong-lac", "to-hieu", "song-hanh", "tinh-lo-10"].forEach((s) => add(PAGE_LINKS[`/he-thong-2f/${s}`], `/he-thong-2f/${s}`));
    }
    const path = part.match(/\/[a-z0-9\-/]*/)?.[0];
    if (path && PAGE_LINKS[path]) add(PAGE_LINKS[path], path);
  }
  return out;
}

// ===== Thanh tab =====

export type NewsTab = { label: string; href: string; active?: boolean };

/** Thanh tab Tin tức / Esport — chỉ các chuyên mục có thật. */
export type NewsTabKey = "kham-pha" | "noi-bat" | "moi-nhat" | "esport";
// Bấm "Tin nổi bật" / "Tin mới nhất" thì trang /tin-tuc chỉ hiện đúng mục đó (lọc bằng ?muc=…).
export function newsTabs(active: NewsTabKey): NewsTab[] {
  return [
    { label: "Khám phá", href: "/tin-tuc", active: active === "kham-pha" },
    { label: "Tin nổi bật", href: "/tin-tuc?muc=noi-bat", active: active === "noi-bat" },
    { label: "Tin mới nhất", href: "/tin-tuc?muc=moi-nhat", active: active === "moi-nhat" },
    { label: "Esport", href: "/tin-tuc/esport", active: active === "esport" },
  ];
}
