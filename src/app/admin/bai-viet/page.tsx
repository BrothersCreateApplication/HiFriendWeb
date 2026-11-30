"use client";
// Bài viết (26/11/2026): danh sách + soạn/sửa bài Tin tức – Esport.
// Bài lấy thẳng từ mã nguồn web (src/data/articles.ts) làm nội dung ban đầu; bài sửa/thêm ở đây được lưu đè lên.
// Điều hướng trong trang bằng #: #/ = danh sách, #/bai-viet/moi = bài mới, #/bai-viet/123 = sửa bài.
import { useEffect, useState } from "react";
import AdminShell, { useAdmin } from "@/components/admin/AdminShell";
import PostList from "@/components/admin/PostList";
import PostEditor from "@/components/admin/PostEditor";
import type { StoreMode } from "@/components/admin/api";

type Route = { view: "list" } | { view: "edit"; id: number | "new" };

function parseHash(): Route {
  const h = typeof window === "undefined" ? "" : window.location.hash.replace(/^#\/?/, "");
  const m = h.match(/^bai-viet\/(moi|\d+)$/);
  return m ? { view: "edit", id: m[1] === "moi" ? "new" : Number(m[1]) } : { view: "list" };
}

export default function AdminPostsPage() {
  const [route, setRoute] = useState<Route>({ view: "list" });
  useEffect(() => {
    const on = () => setRoute(parseHash());
    on();
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);

  const editing = route.view === "edit";
  return (
    <AdminShell
      active="posts"
      title={editing ? (route.id === "new" ? "Viết bài mới" : "Sửa bài viết") : "Bài viết"}
      actions={!editing ? <a className="btn primary" href="#/bai-viet/moi">+ Viết bài mới</a> : undefined}
    >
      <PostsBody route={route} />
    </AdminShell>
  );
}

function PostsBody({ route }: { route: Route }) {
  const { notify, onError } = useAdmin();
  const [mode, setMode] = useState<StoreMode | null>(null);
  return (
    <>
      {mode === "file" && <div className="notice warn">Bài và ảnh đang lưu ngay trên máy chạy web (thư mục <b>content/</b>). Không xoá thư mục này khi cập nhật web.</div>}
      {mode === "static" && <div className="notice error">Web chưa kết nối Supabase nên <b>chưa lưu được bài</b>. Thêm SUPABASE_URL và SUPABASE_SERVICE_KEY rồi chạy lại.</div>}
      {route.view === "list" && <PostList onError={onError} notify={notify} onMode={setMode} />}
      {route.view === "edit" && <PostEditor key={String(route.id)} id={route.id} onError={onError} notify={notify} onMode={setMode} />}
    </>
  );
}
