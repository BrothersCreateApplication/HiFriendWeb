"use client";
// Nhật ký thao tác (26/11/2026): mọi lần lưu / xoá / đăng nhập / xuất file ở trang admin đều được ghi lại.
import { useCallback, useEffect, useMemo, useState } from "react";
import AdminShell, { Box, fmtDateTime, fold, useAdmin } from "@/components/admin/AdminShell";
import { adminCall, Loading } from "@/components/admin/forms";

type Log = { at: string; user: string; role: string; action: string; target?: string };
const ROLE: Record<string, string> = { owner: "Chủ sở hữu", admin: "Quản trị", editor: "Biên tập", sale: "Sale nhượng quyền", branch: "Quản lý chi nhánh" };

export default function AdminLogsPage() {
  return (
    <AdminShell active="logs" title="Nhật ký thao tác" subtitle="Ai đã làm gì, lúc nào. Lưu tối đa 3.000 dòng gần nhất.">
      <Body />
    </AdminShell>
  );
}

function Body() {
  const { onError } = useAdmin();
  const [items, setItems] = useState<Log[] | null>(null);
  const [total, setTotal] = useState(0);
  const [q, setQ] = useState("");
  const [user, setUser] = useState("");

  const load = useCallback(async () => {
    try {
      const r = await adminCall<{ items: Log[]; total: number }>("/api/admin/logs");
      setItems(r.items);
      setTotal(r.total);
    } catch (e) {
      onError(e);
    }
  }, [onError]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- tải dữ liệu khi mở trang
    load();
  }, [load]);

  const users = useMemo(() => Array.from(new Set((items ?? []).map((l) => l.user))).sort(), [items]);
  const shown = useMemo(() => {
    const fq = fold(q.trim());
    return (items ?? []).filter((l) => (!user || l.user === user) && (!fq || fold(`${l.action} ${l.target ?? ""}`).includes(fq)));
  }, [items, q, user]);

  if (!items) return <Loading />;
  return (
    <Box title={`Nhật ký (${total})`} flush>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", padding: 10, borderBottom: "1px solid #dcdde1" }}>
        <select className="input" value={user} onChange={(e) => setUser(e.target.value)} aria-label="Lọc theo người">
          <option value="">Tất cả mọi người</option>
          {users.map((u) => <option key={u} value={u}>{u}</option>)}
        </select>
        <input className="input" type="search" style={{ width: 260 }} placeholder="Tìm thao tác..." value={q} onChange={(e) => setQ(e.target.value)} aria-label="Tìm" />
        <button type="button" className="btn" onClick={load} style={{ marginLeft: "auto" }}>Tải lại</button>
      </div>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 720 }}>
          <thead>
            <tr style={{ textAlign: "left", fontSize: 11.5, textTransform: "uppercase", letterSpacing: ".05em" }}>
              {["Thời gian", "Người thực hiện", "Thao tác", "Chi tiết"].map((h) => <th key={h} style={{ padding: 10, borderBottom: "2px solid #23c3f3" }}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {shown.length === 0 && <tr><td colSpan={4} style={{ padding: 20, textAlign: "center", color: "#6b6e76" }}>{items.length ? "Không có dòng khớp." : "Chưa có thao tác nào được ghi."}</td></tr>}
            {shown.map((l, i) => (
              <tr key={i} style={{ borderTop: "1px solid #eeeff1" }}>
                <td style={{ padding: 10, whiteSpace: "nowrap", color: "#50535a" }}>{fmtDateTime(l.at)}</td>
                <td style={{ padding: 10 }}><strong>{l.user}</strong><div className="help">{ROLE[l.role] ?? l.role}</div></td>
                <td style={{ padding: 10, fontWeight: 600 }}>{l.action}</td>
                <td style={{ padding: 10, color: "#50535a" }}>{l.target}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Box>
  );
}
