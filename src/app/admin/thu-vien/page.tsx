"use client";
// Thư viện ảnh (26/11/2026): ảnh có sẵn của web (public/images, chỉ chọn/xem) + ảnh tải lên (tự nén .webp, xoá được).
import AdminShell, { useAdmin } from "@/components/admin/AdminShell";
import MediaLibrary from "@/components/admin/MediaLibrary";

export default function AdminMediaPage() {
  return (
    <AdminShell active="media" title="Thư viện">
      <MediaBody />
    </AdminShell>
  );
}

function MediaBody() {
  const { notify, onError } = useAdmin();
  return <MediaLibrary onError={onError} notify={notify} />;
}
