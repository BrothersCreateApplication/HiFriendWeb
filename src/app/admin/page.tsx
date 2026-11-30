"use client";
// Bảng tin quản trị (26/11/2026) – thay trang "Admin Tools" cũ (bản cũ lưu trong thư mục sao lưu).
// Mọi con số đều lấy từ dữ liệu thật: kho bài viết, thư viện ảnh, 2 kho data khách.
import { useCallback, useEffect, useState } from "react";
import AdminShell, { Box, Icon, useAdmin } from "@/components/admin/AdminShell";
import { api, AuthError, postStatus, todayVN, type MediaItem, type StoreMode } from "@/components/admin/api";
import type { Article } from "@/data/news";
import { formatDate } from "@/data/news-utils";

/** Chấm điểm SEO đơn giản từ nội dung bài (markdown). */
function seoScore(p: Article): number {
  const kw = (p.keywords.split(/[,;]/)[0] || "").replace(/phụ:/, "").trim().toLowerCase();
  const title = (p.seoTitle || p.title).toLowerCase();
  const text = (p.body || "").toLowerCase();
  const words = (p.body.match(/[\p{L}\p{N}]+/gu) || []).length;
  const checks = [
    !!kw,
    !!kw && title.includes(kw),
    (p.seoTitle || p.title).length <= 60,
    p.desc.length >= 120 && p.desc.length <= 160,
    !!kw && text.includes(kw),
    words >= 600,
    /^## /m.test(p.body),
    !!p.image && !!p.imageAlt,
    /\]\(\//.test(p.body),
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}
const noSeo = (p: Article) => !p.desc || p.desc.length < 120 || p.desc.length > 160;
const pillCls = (s: number) => (s >= 80 ? "good" : s >= 50 ? "mid" : "bad");

export default function AdminDashboardPage() {
  return (
    <AdminShell active="dashboard" title="Bảng tin">
      <Dashboard />
    </AdminShell>
  );
}

function Dashboard() {
  const { notify, onError } = useAdmin();
  const [posts, setPosts] = useState<Article[] | null>(null);
  const [mode, setMode] = useState<StoreMode | null>(null);
  const [media, setMedia] = useState<MediaItem[] | null>(null);
  const [leads, setLeads] = useState<{ franchise: number; booking: number } | null>(null);
  const [welcome, setWelcome] = useState(true);
  const [qTitle, setQTitle] = useState("");
  const [qBody, setQBody] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const r = await api.posts();
      setPosts(r.posts);
      setMode(r.mode);
    } catch (e) {
      // Vai trò không có quyền bài viết (Sale, Quản lý chi nhánh): bỏ qua, chỉ báo khi hết phiên
      if (e instanceof AuthError) onError(e);
      setPosts([]);
    }
    api.media().then((r) => setMedia(r.items)).catch(() => setMedia([]));
    try {
      const [f, b] = await Promise.all(["franchise", "booking"].map((k) => fetch(`/api/admin/leads?kind=${k}&count=1`, { cache: "no-store" }).then((r) => (r.ok ? r.json() : { open: 0 }))));
      setLeads({ franchise: f.open ?? 0, booking: b.open ?? 0 });
    } catch {
      setLeads({ franchise: 0, booking: 0 });
    }
  }, [onError]);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- tải dữ liệu khi mở trang
  useEffect(() => { load(); }, [load]);

  const saveDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = qTitle.trim();
    if (!title || saving) return;
    setSaving(true);
    try {
      const { post } = await api.create({
        ref: "", section: "tin-tuc", order: 100, published: false, slug: "", category: "Tin tức", title, cardTitle: title,
        seoTitle: title, desc: "", keywords: "", image: "", imageAlt: "", links: "", date: todayVN(), body: qBody.trim(),
      });
      notify(`Đã lưu bản nháp "${post.title}"`);
      setQTitle("");
      setQBody("");
      load();
    } catch (err) {
      onError(err);
    } finally {
      setSaving(false);
    }
  };

  const live = posts?.filter((p) => postStatus(p) === "live") ?? [];
  const drafts = posts?.filter((p) => postStatus(p) !== "live") ?? [];
  const recent = [...live].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id).slice(0, 5);
  const heavy = media?.filter((m) => m.size > 1024 * 1024).length ?? 0;
  const lowSeo = posts ? [...posts].map((p) => ({ p, s: seoScore(p) })).sort((a, b) => a.s - b.s).slice(0, 5) : [];
  const n = (v: number | undefined | null) => (v === undefined || v === null ? "…" : v);

  return (
    <>
      {welcome && (
        <div className="notice info">
          Chào mừng tới trang quản trị Hi Friends. Từ đây bạn tự đăng bài, sửa bài và quản lý ảnh mà không cần sửa code.
          <button type="button" className="x" onClick={() => setWelcome(false)} aria-label="Đóng">×</button>
        </div>
      )}
      {mode === "file" && (
        <div className="notice warn">Bài viết và ảnh đang lưu ngay trên máy chạy web (thư mục <b>content/</b>), data khách lưu ở thư mục <b>data/</b>. Không xoá 2 thư mục này khi cập nhật web.</div>
      )}
      {mode === "static" && (
        <div className="notice error">Web chưa kết nối Supabase nên chưa lưu được bài. Thêm SUPABASE_URL và SUPABASE_SERVICE_KEY rồi chạy lại.</div>
      )}
      <div className="dash">
        <div className="col">
          <Box title="Tổng quan">
            <div className="glance">
              <a href="/admin/bai-viet"><Icon name="post" size={16} /> <span><b>{n(posts?.length)}</b> bài viết</span></a>
              <a href="/admin/bai-viet"><Icon name="eye" size={16} /> <span><b>{posts ? live.length : "…"}</b> đang hiện trên web</span></a>
              <a href="/admin/bai-viet"><Icon name="pin" size={16} /> <span><b>{posts ? drafts.length : "…"}</b> bản nháp / hẹn ngày</span></a>
              <a href="/admin/thu-vien"><Icon name="media" size={16} /> <span><b>{n(media?.length)}</b> ảnh trong thư viện</span></a>
            </div>
            <p className="help" style={{ margin: "12px 0 0" }}>
              {mode === "supabase" ? "Bài và ảnh lưu trên Supabase." : mode === "file" ? "Bài và ảnh lưu trên máy chạy web." : ""}
            </p>
          </Box>
          <Box title="Hoạt động" alt>
            <p style={{ margin: "0 0 6px", fontWeight: 600 }}>Mới đăng gần đây</p>
            <ul className="plain act">
              {recent.map((p) => (
                <li key={p.id}><time>{formatDate(p.date)}</time><a href={`/admin/bai-viet#/bai-viet/${p.id}`}>{p.cardTitle || p.title}</a></li>
              ))}
              {posts && recent.length === 0 && <li style={{ display: "block" }} className="help">Chưa có bài nào đang hiện.</li>}
            </ul>
          </Box>
        </div>
        <div className="col">
          <Box title="Bản nháp nhanh">
            <form onSubmit={saveDraft}>
              <label className="field"><span>Tiêu đề</span><input className="input" value={qTitle} onChange={(e) => setQTitle(e.target.value)} required /></label>
              <label className="field"><span>Nội dung</span><textarea className="input" rows={4} placeholder="Bạn đang nghĩ gì?" value={qBody} onChange={(e) => setQBody(e.target.value)} /></label>
              <button type="submit" className="btn primary" disabled={saving || !qTitle.trim()}>{saving ? "Đang lưu..." : "Lưu nháp"}</button>
            </form>
          </Box>
          <Box title="Cần xử lý" alt>
            <ul className="plain act">
              <li style={{ gridTemplateColumns: "34px 1fr" }}><span className={`pill ${leads?.franchise ? "bad" : "good"}`} style={{ minWidth: 0 }}>{n(leads?.franchise)}</span><a href="/admin/data-nhuong-quyen">Lead nhượng quyền chưa xử lý</a></li>
              <li style={{ gridTemplateColumns: "34px 1fr" }}><span className={`pill ${leads?.booking ? "bad" : "good"}`} style={{ minWidth: 0 }}>{n(leads?.booking)}</span><a href="/admin/data-dat-cho">Đặt chỗ, liên hệ của khách chơi game chưa xử lý</a></li>
              <li style={{ gridTemplateColumns: "34px 1fr" }}><span className="pill mid" style={{ minWidth: 0 }}>{posts ? posts.filter(noSeo).length : "…"}</span><a href="/admin/bai-viet">Bài thiếu hoặc sai độ dài mô tả SEO (120–160 ký tự)</a></li>
              <li style={{ gridTemplateColumns: "34px 1fr" }}><span className="pill mid" style={{ minWidth: 0 }}>{media ? heavy : "…"}</span><a href="/admin/thu-vien">Ảnh nặng trên 1 MB nên nén lại</a></li>
            </ul>
          </Box>
          <Box title="Điểm SEO các bài">
            <ul className="plain act">
              {lowSeo.map(({ p, s }) => (
                <li key={p.id} style={{ gridTemplateColumns: "60px 1fr" }}><span className={`pill ${pillCls(s)}`}>{s}/100</span><a href={`/admin/bai-viet#/bai-viet/${p.id}`}>{p.cardTitle || p.title}</a></li>
              ))}
            </ul>
            <p className="help" style={{ margin: "8px 0 0" }}>5 bài điểm thấp nhất, nên sửa trước.</p>
          </Box>
        </div>
      </div>
    </>
  );
}
