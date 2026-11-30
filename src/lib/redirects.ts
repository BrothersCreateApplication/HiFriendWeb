// Chuyển hướng 301/302 (26/11/2026). Áp dụng cho đường dẫn không còn trang (trang 404) và bài viết đã đổi đường dẫn.
import { permanentRedirect, redirect } from "next/navigation";
import { getDoc, readDoc, writeDoc } from "@/lib/site-store";

export type RedirectRule = { from: string; to: string; code: 301 | 302; note?: string; auto?: boolean; createdAt: string };

/** Chuẩn hoá đường dẫn: bắt đầu bằng "/", bỏ dấu "/" cuối, bỏ tên miền nếu dán cả link. */
export function normalizePath(input: string): string {
  let s = (input || "").trim();
  try {
    if (/^https?:\/\//i.test(s)) s = new URL(s).pathname;
  } catch {
    /* giữ nguyên */
  }
  s = s.split("#")[0].split("?")[0];
  if (!s.startsWith("/")) s = "/" + s;
  s = s.replace(/\/{2,}/g, "/");
  if (s.length > 1) s = s.replace(/\/+$/, "");
  try {
    s = decodeURI(s);
  } catch {
    /* giữ nguyên */
  }
  return s.toLowerCase();
}

export async function listRedirects(): Promise<RedirectRule[]> {
  return (await readDoc<RedirectRule[]>("redirects")) ?? [];
}

/** Thêm/cập nhật 1 rule. Bỏ qua nếu from = to. Tự gỡ rule ngược chiều để không bị vòng lặp. */
export async function upsertRedirect(rule: Omit<RedirectRule, "createdAt">): Promise<RedirectRule[]> {
  const from = normalizePath(rule.from);
  // Chỉ chuyển hướng nội bộ để tránh biến website thành open redirect.
  const to = normalizePath(rule.to);
  if (from === to) return listRedirects();
  const list = (await listRedirects()).filter((r) => r.from !== from && !(r.from === to && r.to === from));
  // Rule cũ trỏ tới "from" thì trỏ thẳng tới đích mới (tránh chuyển 2 lần)
  for (const r of list) if (r.to === from) r.to = to;
  list.unshift({ ...rule, from, to, createdAt: new Date().toISOString() });
  await writeDoc("redirects", list);
  return list;
}

/** Trang công khai gọi trước khi báo 404: có rule thì chuyển hướng (hàm này không trả về). */
export async function redirectIfRule(pathname: string): Promise<void> {
  const rules = (await getDoc<RedirectRule[]>("redirects")) ?? [];
  if (!rules.length) return;
  const p = normalizePath(pathname);
  const hit = rules.find((r) => r.from === p);
  if (!hit) return;
  if (hit.code === 302) redirect(hit.to);
  permanentRedirect(hit.to);
}
