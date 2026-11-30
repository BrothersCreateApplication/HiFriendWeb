"use client";
// Nhân viên (26/11/2026): tài khoản riêng (email + mật khẩu) và vai trò cho từng người.
import { useCallback, useEffect, useState } from "react";
import AdminShell, { Box, fmtDateTime, useAdmin } from "@/components/admin/AdminShell";
import { adminCall, Field, Grid, Loading, Text } from "@/components/admin/forms";

type Role = "admin" | "editor" | "sale" | "branch";
type Staff = { id: string; name: string; email: string; role: Role; branch?: string; active: boolean; createdAt: string; lastLoginAt?: string };
const ROLE: Record<Role, { label: string; desc: string }> = {
  admin: { label: "Quản trị", desc: "Toàn quyền vận hành, cài đặt, nhân viên (trừ tài khoản Quản trị khác)." },
  editor: { label: "Biên tập", desc: "Bài viết, Thư viện, Trang chủ, Trang, Menu, Thông báo, Chuyển hướng." },
  sale: { label: "Sale nhượng quyền", desc: "Chỉ Data nhượng quyền (xem, gọi, cập nhật). Không xuất file." },
  branch: { label: "Quản lý chi nhánh", desc: "Data đặt chỗ và thông tin của chi nhánh được giao. Không xuất file." },
};
const BRANCHES = ["Hồng Lạc", "Tô Hiệu", "Song Hành", "Tỉnh Lộ 10"];
const EMPTY = { id: "", name: "", email: "", role: "editor" as Role, branch: "", password: "", active: true };

export default function AdminStaffPage() {
  return (
    <AdminShell active="staff" title="Nhân viên" subtitle="Mỗi người một tài khoản, đăng nhập bằng email + mật khẩu. Chủ sở hữu luôn vào được bằng mật khẩu chủ (ADMIN_PASSWORD).">
      <Body />
    </AdminShell>
  );
}

function Body() {
  const { notify, onError, me } = useAdmin();
  const [items, setItems] = useState<Staff[] | null>(null);
  const [form, setForm] = useState<typeof EMPTY | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      setItems((await adminCall<{ items: Staff[] }>("/api/admin/staff")).items);
    } catch (e) {
      onError(e);
    }
  }, [onError]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- tải dữ liệu khi mở trang
    load();
  }, [load]);

  const submit = async (patch?: Partial<typeof EMPTY>) => {
    const body = { ...(form ?? EMPTY), ...patch };
    setBusy(true);
    try {
      await adminCall("/api/admin/staff", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      notify(body.id ? "Đã cập nhật tài khoản" : "Đã tạo tài khoản");
      setForm(null);
      load();
    } catch (e) {
      onError(e);
    } finally {
      setBusy(false);
    }
  };

  const remove = async (s: Staff) => {
    if (!window.confirm(`Xoá tài khoản ${s.name} (${s.email})? Người này sẽ không đăng nhập được nữa.`)) return;
    try {
      await adminCall(`/api/admin/staff?id=${encodeURIComponent(s.id)}`, { method: "DELETE" });
      notify("Đã xoá tài khoản");
      load();
    } catch (e) {
      onError(e);
    }
  };

  if (!items) return <Loading />;
  const canEdit = (r: Role) => me?.role === "owner" || r !== "admin";

  return (
    <>
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 12 }}>
        <button type="button" className="btn primary" onClick={() => setForm({ ...EMPTY })}>+ Thêm nhân viên</button>
      </div>

      {form && (
        <>
          <Box title={form.id ? `Sửa tài khoản: ${form.name}` : "Tài khoản mới"}>
            <Grid>
              <Field label="Họ tên"><Text value={form.name} onChange={(v) => setForm({ ...form, name: v })} /></Field>
              <Field label="Email đăng nhập"><Text type="email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} /></Field>
              <Field label="Vai trò" help={ROLE[form.role].desc}>
                <select className="input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as Role })}>
                  {(Object.keys(ROLE) as Role[]).filter((r) => canEdit(r)).map((r) => <option key={r} value={r}>{ROLE[r].label}</option>)}
                </select>
              </Field>
              {form.role === "branch" && (
                <Field label="Chi nhánh phụ trách">
                  <select className="input" value={form.branch} onChange={(e) => setForm({ ...form, branch: e.target.value })}>
                    <option value="">– Chọn chi nhánh –</option>
                    {BRANCHES.map((b) => <option key={b} value={b}>{b}</option>)}
                  </select>
                </Field>
              )}
              <Field label={form.id ? "Mật khẩu mới (bỏ trống nếu không đổi)" : "Mật khẩu"} help="Tối thiểu 10 ký tự. Gửi riêng cho nhân viên, không gửi qua nhóm chat chung.">
                <Text type="password" value={form.password} onChange={(v) => setForm({ ...form, password: v })} />
              </Field>
            </Grid>
            <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
              <button type="button" className="btn primary" disabled={busy} onClick={() => submit()}>{busy ? "Đang lưu..." : form.id ? "Lưu tài khoản" : "Tạo tài khoản"}</button>
              <button type="button" className="btn" onClick={() => setForm(null)}>Huỷ</button>
            </div>
          </Box>
          <div style={{ height: 16 }} />
        </>
      )}

      <Box title={`Tài khoản (${items.length})`} alt flush>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 760 }}>
            <thead>
              <tr style={{ textAlign: "left", fontSize: 11.5, textTransform: "uppercase", letterSpacing: ".05em" }}>
                {["Nhân viên", "Vai trò", "Trạng thái", "Đăng nhập cuối", ""].map((h) => <th key={h} style={{ padding: 10, borderBottom: "2px solid #23c3f3" }}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderTop: "1px solid #eeeff1", background: "#fafafa" }}>
                <td style={{ padding: 10 }}><strong>Chủ sở hữu</strong><div className="help">Đăng nhập bằng mật khẩu chủ (ADMIN_PASSWORD trong .env.local)</div></td>
                <td style={{ padding: 10 }}>Chủ sở hữu</td><td style={{ padding: 10 }}>Luôn hoạt động</td><td style={{ padding: 10 }}>–</td><td />
              </tr>
              {items.length === 0 && <tr><td colSpan={5} style={{ padding: 20, textAlign: "center", color: "#6b6e76" }}>Chưa có tài khoản nhân viên nào.</td></tr>}
              {items.map((s) => (
                <tr key={s.id} style={{ borderTop: "1px solid #eeeff1", opacity: s.active ? 1 : 0.6 }}>
                  <td style={{ padding: 10 }}><strong>{s.name}</strong><div className="help">{s.email}</div></td>
                  <td style={{ padding: 10 }}>{ROLE[s.role].label}{s.branch ? ` – ${s.branch}` : ""}</td>
                  <td style={{ padding: 10, fontWeight: 700, color: s.active ? "#1a7f45" : "#c0262d" }}>{s.active ? "Hoạt động" : "Đã khoá"}</td>
                  <td style={{ padding: 10 }}>{s.lastLoginAt ? fmtDateTime(s.lastLoginAt) : "Chưa đăng nhập"}</td>
                  <td style={{ padding: 10, textAlign: "right", whiteSpace: "nowrap" }}>
                    {canEdit(s.role) ? (
                      <>
                        <button type="button" className="btn sm" style={{ height: 28 }} onClick={() => setForm({ id: s.id, name: s.name, email: s.email, role: s.role, branch: s.branch ?? "", password: "", active: s.active })}>Sửa</button>{" "}
                        <button type="button" className="btn sm" style={{ height: 28 }} onClick={() => submit({ id: s.id, name: s.name, email: s.email, role: s.role, branch: s.branch ?? "", password: "", active: !s.active })}>{s.active ? "Khoá" : "Mở khoá"}</button>{" "}
                        <button type="button" className="btn sm" style={{ height: 28, color: "#c0262d" }} onClick={() => remove(s)}>Xoá</button>
                      </>
                    ) : <span className="help">Chỉ Chủ sở hữu sửa được</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Box>
      <div style={{ height: 16 }} />
      <Box title="Quyền của từng vai trò">
        <ul className="plain act">
          <li style={{ gridTemplateColumns: "160px 1fr" }}><strong>Chủ sở hữu</strong><span>Toàn quyền, kể cả tài khoản Quản trị.</span></li>
          {(Object.keys(ROLE) as Role[]).map((r) => <li key={r} style={{ gridTemplateColumns: "160px 1fr" }}><strong>{ROLE[r].label}</strong><span>{ROLE[r].desc}</span></li>)}
        </ul>
      </Box>
    </>
  );
}
