"use client";

import type { Article } from "@/data/news";

export type StoreMode = "supabase" | "file" | "static";
export type MediaItem = { name: string; url: string; size: number; createdAt: string; source?: boolean; folder?: string };
export type PostDraft = Omit<Article, "id"> & { id?: number };

export class AuthError extends Error {}

async function call<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...init, cache: "no-store" });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) throw new AuthError(data.error ?? "Phiên đăng nhập đã hết.");
  if (!res.ok) throw new Error(data.error ?? `Lỗi ${res.status}`);
  return data as T;
}

const json = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

export const api = {
  me: () => fetch("/api/admin/me", { cache: "no-store" }).then((r) => r.ok),
  login: (password: string) => call<{ ok: true }>("/api/admin/login", json("POST", { password })),
  logout: () => fetch("/api/admin/logout", { method: "POST" }),
  posts: () => call<{ posts: Article[]; source: "store" | "seed"; mode: StoreMode }>("/api/admin/posts"),
  post: (id: number) => call<{ post: Article }>(`/api/admin/posts/${id}`),
  create: (p: PostDraft) => call<{ post: Article }>("/api/admin/posts", json("POST", p)),
  update: (id: number, p: PostDraft) => call<{ post: Article }>(`/api/admin/posts/${id}`, json("PUT", p)),
  remove: (id: number) => call<{ ok: true }>(`/api/admin/posts/${id}`, { method: "DELETE" }),
  media: () => call<{ items: MediaItem[] }>("/api/admin/media"),
  upload: (file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    return call<{ item: MediaItem }>("/api/admin/media", { method: "POST", body: fd });
  },
  removeMedia: (name: string) => call<{ ok: true }>(`/api/admin/media?name=${encodeURIComponent(name)}`, { method: "DELETE" }),
};

export const todayVN = () => new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10);

export type PostStatus = "live" | "scheduled" | "draft";
export const postStatus = (p: Pick<Article, "published" | "date">): PostStatus =>
  !p.published ? "draft" : p.date > todayVN() ? "scheduled" : "live";

export const STATUS_LABEL: Record<PostStatus, string> = { live: "Đã đăng", scheduled: "Hẹn ngày", draft: "Bản nháp" };
export const SECTION_LABEL = { "tin-tuc": "Tin tức", esport: "Esport" } as const;

export function formatSize(n: number) {
  return n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`;
}
