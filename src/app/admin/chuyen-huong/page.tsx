"use client";
// Chuyển hướng 301/302 (26/11/2026): link cũ không còn trang thì tự chuyển sang link mới, giữ SEO.
// Rule tự tạo khi đổi đường dẫn bài viết đã đăng.
import { useState } from "react";
import AdminShell, { Box, fmtDateTime } from "@/components/admin/AdminShell";
import { Loading, SaveBar, useSiteDoc } from "@/components/admin/forms";

type Rule = { from: string; to: string; code: 301 | 302; note?: string; auto?: boolean; createdAt: string };

export default function AdminRedirectsPage() {
  return (
    <AdminShell active="redirects" title="Chuyển hướng 301" subtitle="Khi khách mở link cũ không còn trang, web tự chuyển sang link mới (301 = chuyển hẳn, giữ điểm SEO; 302 = tạm thời).">
      <Body />
    </AdminShell>
  );
}

function Body() {
  const doc = useSiteDoc<Rule[]>("redirects");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [code, setCode] = useState<301 | 302>(301);
  const [q, setQ] = useState("");
  if (!doc.data) return <Loading />;
  const list = doc.data;
  const shown = list.filter((r) => !q || `${r.from} ${r.to}`.toLowerCase().includes(q.toLowerCase()));

  const add = () => {
    const f = from.trim();
    const t = to.trim();
    if (!f || !t) return;
    doc.update((l) => [{ from: f, to: t, code, createdAt: new Date().toISOString() }, ...l.filter((r) => r.from !== f)]);
    setFrom("");
    setTo("");
  };

  return (
    <>
      <Box title="Thêm chuyển hướng">
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "flex-end" }}>
          <label className="field" style={{ flex: 1, minWidth: 220, margin: 0 }}><span>Link cũ</span><input className="input" value={from} onChange={(e) => setFrom(e.target.value)} placeholder="/tin-tuc/bai-cu" /></label>
          <label className="field" style={{ flex: 1, minWidth: 220, margin: 0 }}><span>Chuyển tới</span><input className="input" value={to} onChange={(e) => setTo(e.target.value)} placeholder="/tin-tuc/bai-moi" /></label>
          <label className="field" style={{ margin: 0 }}><span>Kiểu</span>
            <select className="input" value={code} onChange={(e) => setCode(Number(e.target.value) as 301 | 302)}><option value={301}>301 – chuyển hẳn</option><option value={302}>302 – tạm thời</option></select>
          </label>
          <button type="button" className="btn primary" onClick={add} disabled={!from.trim() || !to.trim()}>Thêm vào danh sách</button>
        </div>
        <p className="help" style={{ marginBottom: 0 }}>Chỉ chuyển hướng trong website. Có thể dán link đầy đủ, web tự lấy phần đường dẫn. Chỉ áp dụng cho link không còn trang (trang đang có thì vẫn mở bình thường).</p>
      </Box>
      <div style={{ height: 16 }} />
      <Box title={`Danh sách (${list.length})`} alt flush>
        <div style={{ padding: 10, borderBottom: "1px solid #dcdde1" }}>
          <input className="input" type="search" style={{ width: 280, maxWidth: "100%" }} placeholder="Tìm theo đường dẫn..." value={q} onChange={(e) => setQ(e.target.value)} aria-label="Tìm" />
        </div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 720 }}>
            <thead>
              <tr style={{ textAlign: "left", fontSize: 11.5, textTransform: "uppercase", letterSpacing: ".05em" }}>
                <th style={{ padding: 10, borderBottom: "2px solid #23c3f3" }}>Link cũ</th>
                <th style={{ padding: 10, borderBottom: "2px solid #23c3f3" }}>Chuyển tới</th>
                <th style={{ padding: 10, borderBottom: "2px solid #23c3f3" }}>Kiểu</th>
                <th style={{ padding: 10, borderBottom: "2px solid #23c3f3" }}>Ghi chú</th>
                <th style={{ padding: 10, borderBottom: "2px solid #23c3f3" }} />
              </tr>
            </thead>
            <tbody>
              {shown.length === 0 && <tr><td colSpan={5} style={{ padding: 20, textAlign: "center", color: "#6b6e76" }}>{list.length ? "Không có rule khớp." : "Chưa có chuyển hướng nào."}</td></tr>}
              {shown.map((r) => (
                <tr key={r.from} style={{ borderTop: "1px solid #eeeff1" }}>
                  <td style={{ padding: 10, fontFamily: "monospace" }}>{r.from}</td>
                  <td style={{ padding: 10, fontFamily: "monospace" }}>{r.to}</td>
                  <td style={{ padding: 10 }}>{r.code}</td>
                  <td style={{ padding: 10, color: "#50535a" }}>{r.auto ? "Tự tạo khi đổi link bài · " : ""}{r.note ? r.note + " · " : ""}{fmtDateTime(r.createdAt)}</td>
                  <td style={{ padding: 10, textAlign: "right", whiteSpace: "nowrap" }}>
                    <a className="btn sm" style={{ height: 28 }} href={r.from} target="_blank" rel="noopener">Thử</a>{" "}
                    <button type="button" className="btn sm" style={{ height: 28, color: "#c0262d" }} onClick={() => doc.update((l) => l.filter((x) => x.from !== r.from))}>Xoá</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Box>
      <SaveBar dirty={doc.dirty} saving={doc.saving} onSave={() => doc.save()} onReset={doc.reload} note="Nút “Thử” chỉ đúng sau khi đã lưu." />
    </>
  );
}
