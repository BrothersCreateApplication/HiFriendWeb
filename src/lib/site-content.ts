// Đọc nội dung website đã sửa ở trang admin, trộn với nội dung mặc định trong mã nguồn (chỉ dùng phía máy chủ).
import { getDoc } from "@/lib/site-store";
import {
  DEFAULT_HOME, DEFAULT_MENU, DEFAULT_SITE,
  type HomeDoc, type MenuDoc, type Notice, type PageKey, type PagesDoc, type SiteDoc, type SiteInfo,
} from "@/lib/site-types";
import type { Metadata } from "next";
import { stores as staticStores, type Store } from "@/data/stores";

/** Thông tin website (không kèm bot token). */
export async function getSiteInfo(): Promise<SiteInfo> {
  const d = (await getDoc<SiteDoc>("site")) ?? {};
  const { telegramBotToken: _t, ...rest } = d as SiteDoc; // eslint-disable-line @typescript-eslint/no-unused-vars
  return { ...DEFAULT_SITE, ...rest, telegramChatBranches: { ...(rest.telegramChatBranches ?? {}) } };
}

export async function getMenu(): Promise<MenuDoc> {
  const d = await getDoc<MenuDoc>("menu");
  return d && Array.isArray(d.header) && Array.isArray(d.footer) ? d : DEFAULT_MENU;
}

export async function getNotices(): Promise<Notice[]> {
  return (await getDoc<Notice[]>("notices")) ?? [];
}

export async function getHome(): Promise<HomeDoc> {
  const d = await getDoc<HomeDoc>("home");
  if (!d) return DEFAULT_HOME;
  // Thêm các khối mới (nếu mã nguồn có thêm khối) vào cuối, giữ thứ tự đã lưu
  const known = new Set(d.sections.map((s) => s.key));
  const sections = [...d.sections, ...DEFAULT_HOME.sections.filter((s) => !known.has(s.key))];
  return { slides: d.slides?.length ? d.slides : DEFAULT_HOME.slides, sections };
}

export async function getPages(): Promise<PagesDoc> {
  return (await getDoc<PagesDoc>("pages")) ?? {};
}

/** SEO riêng của 1 trang cố định (Trang > SEO). Không nhập gì thì dùng mặc định của web. */
export async function pageMetadata(key: PageKey): Promise<Metadata> {
  const p = (await getPages())[key];
  if (!p) return {};
  const m: Metadata = {};
  if (p.seoTitle) m.title = p.seoTitle;
  if (p.seoDescription) m.description = p.seoDescription;
  if (p.ogImage) m.openGraph = { images: [p.ogImage] };
  return m;
}

/** 4 chi nhánh: bản đã sửa ở admin, chưa sửa thì lấy src/data/stores.ts. */
export async function getStores(): Promise<Store[]> {
  const d = await getDoc<Store[]>("branches");
  return Array.isArray(d) && d.length ? d : staticStores;
}

export async function getStoreBySlugLive(slug: string): Promise<Store | undefined> {
  return (await getStores()).find((s) => s.slug === slug);
}
