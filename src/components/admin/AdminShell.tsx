"use client";
// Khung trang quản trị Hi Friends theo bản xem trước đã duyệt (26/11/2026):
// bố cục kiểu wp-admin (thanh trên + menu trái chia nhóm Nội dung / Website / Cài đặt),
// khoác theme web: nền trắng, chữ đen đậm viết hoa, mục đang chọn khối hồng, tiêu đề sao + khung xanh, góc vuông.
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { AuthError } from "./api";

export type Toast = (msg: string, kind?: "ok" | "error") => void;

export type Me = { name: string; role: Role; roleLabel: string; branch: string | null };
type Ctx = { notify: Toast; onError: (e: unknown) => void; refreshCounts: () => void; me: Me | null };
const AdminCtx = createContext<Ctx>({ notify: () => {}, onError: () => {}, refreshCounts: () => {}, me: null });
/** Dùng trong các màn admin: báo toast, xử lý lỗi (hết phiên → về màn đăng nhập). */
export const useAdmin = () => useContext(AdminCtx);

/* ─── Biểu tượng (nét mảnh, giống bản xem trước) ─── */
const I: Record<string, ReactNode> = {
  dash: <path d="M3 13h8V3H3zM13 21h8V11h-8zM3 21h8v-6H3zM13 3v6h8V3z" />,
  post: <><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" /><path d="M14 3v6h6M8 13h8M8 17h5" /></>,
  media: <><rect x="3" y="4" width="18" height="16" /><circle cx="9" cy="10" r="2" /><path d="m21 17-5-5-9 8" /></>,
  mail: <><rect x="3" y="5" width="18" height="14" /><path d="m3 7 9 6 9-6" /></>,
  users: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a5.5 5.5 0 0 1 3.5 6" /></>,
  home: <><path d="M3 11 12 4l9 7" /><path d="M5 10v10h14V10" /></>,
  page: <><path d="M6 3h9l4 4v14H6z" /><path d="M14 3v5h5" /></>,
  branch: <><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></>,
  list: <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />,
  bell: <><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10 21h4" /></>,
  swap: <path d="M4 7h14l-3-3M20 17H6l3 3" />,
  gear: <><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1" /></>,
  shield: <path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" />,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  help: <><circle cx="12" cy="12" r="9" /><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17h.01" /></>,
  up: <path d="m6 15 6-6 6 6" />,
  eye: <><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" /><circle cx="12" cy="12" r="3" /></>,
  pin: <path d="M12 17v5M5 17h14l-2-4V4H7v9z" />,
  menu: <path d="M4 6h16M4 12h16M4 18h16" />,
};
export function Icon({ name, size }: { name: string; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {I[name]}
    </svg>
  );
}

/* ─── Menu trái ─── */
type MenuItem =
  | { phase: string }
  | { sep: true }
  | { key: string; label: string; icon: string; href?: string; badge?: "franchise" | "booking"; sub?: [string, string][]; soon?: boolean; roles?: Role[] };

export type Role = "owner" | "admin" | "editor" | "sale" | "branch";
const R_CONTENT: Role[] = ["owner", "admin", "editor"];
const R_ADMIN: Role[] = ["owner", "admin"];

// Menu theo bản duyệt; mỗi vai trò chỉ thấy mục mình có quyền (26/11/2026)
const MENU: MenuItem[] = [
  { phase: "Nội dung" },
  { key: "dashboard", label: "Bảng tin", icon: "dash", href: "/admin" },
  { key: "posts", label: "Bài viết", icon: "post", href: "/admin/bai-viet", sub: [["/admin/bai-viet", "Tất cả bài viết"], ["/admin/bai-viet#/bai-viet/moi", "Viết bài mới"]], roles: R_CONTENT },
  { key: "media", label: "Thư viện", icon: "media", href: "/admin/thu-vien", roles: [...R_CONTENT, "branch"] },
  { key: "franchise", label: "Data nhượng quyền", icon: "mail", href: "/admin/data-nhuong-quyen", badge: "franchise", roles: [...R_ADMIN, "sale"] },
  { key: "booking", label: "Data đặt chỗ", icon: "users", href: "/admin/data-dat-cho", badge: "booking", roles: [...R_ADMIN, "branch"] },
  { sep: true },
  { phase: "Website" },
  { key: "home", label: "Trang chủ", icon: "home", href: "/admin/trang-chu", roles: R_CONTENT },
  { key: "pages", label: "Trang", icon: "page", href: "/admin/trang", roles: R_CONTENT },
  { key: "branch", label: "Chi nhánh", icon: "branch", href: "/admin/chi-nhanh", roles: [...R_ADMIN, "branch"] },
  { key: "menu", label: "Menu", icon: "list", href: "/admin/menu", roles: R_CONTENT },
  { key: "notices", label: "Thông báo", icon: "bell", href: "/admin/thong-bao", roles: R_CONTENT },
  { key: "redirects", label: "Chuyển hướng 301", icon: "swap", href: "/admin/chuyen-huong", roles: R_CONTENT },
  { sep: true },
  { phase: "Cài đặt" },
  { key: "settings", label: "Thông tin website", icon: "gear", href: "/admin/thong-tin", sub: [["/admin/thong-tin#thong-tin", "Thông tin & liên hệ"], ["/admin/thong-tin#seo", "SEO mặc định"], ["/admin/thong-tin#do-luong", "Đo lường"], ["/admin/thong-tin#telegram", "Báo tin Telegram"]], roles: R_ADMIN },
  { key: "staff", label: "Nhân viên", icon: "shield", href: "/admin/nhan-vien", roles: R_ADMIN },
  { key: "logs", label: "Nhật ký thao tác", icon: "clock", href: "/admin/nhat-ky", roles: R_ADMIN },
  { key: "guide", label: "Hướng dẫn", icon: "help", href: "/admin/huong-dan" },
];

/* ─── CSS theo bản xem trước (đặt trong .hfa để không ảnh hưởng web) ─── */
const CSS = `
.hfa{--line:#dcdde1;--line-2:#c4c6cb;--ink:#1d1e22;--ink-2:#50535a;--ink-3:#6b6e76;--soft:#fafafa;--pink:#e92a90;--pink-d:#c91d7a;--cyan:#23c3f3;--cyan-d:#0a7fa8;--ok:#1a7f45;--ok-bg:#e9f7ef;--warn:#8a4b00;--warn-bg:#fff4e0;--bad:#c0262d;--bad-bg:#fdecec;
  min-height:100vh;background:#fff;color:var(--ink);font:13px/1.5 Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
.hfa *{box-sizing:border-box}
:where(.hfa) a{color:var(--cyan-d);text-decoration:none}:where(.hfa) a:hover{color:var(--pink)}
:where(.hfa) :where(button,input,select,textarea){border-radius:0}
.hfa :focus-visible{outline:2px solid var(--cyan);outline-offset:1px}
.hfa .topbar{position:sticky;top:0;z-index:50;height:56px;background:#fff;color:#111;border-bottom:1px solid var(--line);text-transform:uppercase;font-weight:800;letter-spacing:.03em;display:flex;align-items:center;gap:2px;padding:0 12px 0 8px;font-size:12.5px}
.hfa .topbar a,.hfa .topbar button{color:#111;background:none;border:0;height:56px;font-size:12px;display:inline-flex;align-items:center;gap:6px;padding:0 10px;cursor:pointer;font-weight:800;text-transform:uppercase;letter-spacing:.03em}
.hfa .topbar a:hover,.hfa .topbar button:hover{color:var(--pink)}
.hfa .brand{padding-right:18px!important}
.hfa .brand span{font-family:"Druk Wide",Inter,sans-serif;font-weight:900;font-size:19px;letter-spacing:.01em;text-transform:uppercase;color:#000}
.hfa .spacer{flex:1}
.hfa .menu-toggle{display:none!important}
.hfa .shell{display:flex;min-height:calc(100vh - 56px)}
.hfa .side{width:200px;flex-shrink:0;background:#fff;border-right:1px solid var(--line);padding:10px 0 24px}
.hfa .side nav{position:sticky;top:56px}
.hfa .side .item>a,.hfa .side .item>span{display:flex;align-items:center;gap:10px;padding:10px 14px;color:#111;font-weight:800;font-size:12.5px;text-transform:uppercase;letter-spacing:.03em;position:relative}
.hfa .side .item>a:hover{color:var(--pink)}
.hfa .side .item svg{width:18px;height:18px;flex-shrink:0;opacity:.75}
.hfa .side .item.on>a{background:var(--pink);color:#fff}
.hfa .side .item.on>a svg{opacity:1}
.hfa .side .item.on>a::after{content:"";position:absolute;right:-1px;top:50%;translate:0 -50%;border:8px solid transparent;border-right-color:#fff}
.hfa .side .item.soon>span{color:#9a9ca3;cursor:default}
.hfa .side .soon-tag{margin-left:auto;font-size:9.5px;font-weight:700;letter-spacing:.04em;border:1px solid #c4c6cb;color:#6b6e76;padding:0 4px;line-height:15px}
.hfa .side .sub{background:var(--soft);padding:6px 0 8px;border-bottom:1px solid var(--line)}
.hfa .side .sub a{display:block;padding:5px 12px 5px 42px;color:var(--ink-3);font-size:12.5px;font-weight:500}
.hfa .side .sub a:hover{color:var(--pink)}
.hfa .side .badge{margin-left:auto;background:var(--cyan);color:#00222f;font-size:10.5px;font-weight:700;padding:0 6px;line-height:17px}
.hfa .side .item.on .badge{background:#fff;color:#000}
.hfa .side .sep{height:1px;background:var(--line);margin:8px 0}
.hfa .side .phase{font-size:10px;letter-spacing:.08em;text-transform:uppercase;color:var(--ink-3);padding:6px 14px 2px;font-weight:700}
.hfa .main{flex:1;min-width:0;padding:18px 20px 60px}
.hfa .head{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-bottom:14px;padding:6px 0 4px}
.hfa .head .actions{margin-left:auto;display:flex;flex-wrap:wrap;gap:6px}
.hfa h1.hl-title{margin:0;font-size:24px;font-weight:900;text-transform:uppercase;line-height:1;display:inline-flex;align-items:center;gap:10px}
.hfa h1.hl-title img{width:1.35em;height:1.35em;rotate:8deg}
.hfa h1.hl-title .hl{display:inline-block;background:var(--cyan);color:#fff;padding:.34em .45em .28em;rotate:-2deg;letter-spacing:.01em}
.hfa .sub-title{width:100%;color:var(--ink-2);margin:2px 0 0}
.hfa .btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:32px;padding:0 12px;border:1px solid var(--line-2);background:#fff;color:var(--ink);cursor:pointer;font-weight:800;font-size:11.5px;text-transform:uppercase;letter-spacing:.04em;white-space:nowrap}
.hfa .btn:hover{border-color:var(--ink-3);color:var(--ink)}
.hfa .btn.primary{background:var(--pink);border-color:var(--pink);color:#fff}
.hfa .btn.primary:hover{background:var(--pink-d);border-color:var(--pink-d);color:#fff}
.hfa .btn:disabled{opacity:.5;cursor:default}
.hfa .input{height:30px;border:1px solid var(--line-2);background:#fff;padding:0 8px;min-width:0}
.hfa textarea.input{height:auto;padding:6px 8px;resize:vertical}
.hfa .input:focus{border-color:var(--cyan);outline:none;box-shadow:0 0 0 1px var(--cyan)}
.hfa .notice{background:#fff;border:1px solid var(--line);border-left:4px solid var(--ok);padding:9px 12px;margin-bottom:14px;display:flex;gap:10px;align-items:center}
.hfa .notice.info{border-left-color:var(--cyan)}
.hfa .notice.warn{border-left-color:#e0a100;background:#fffaf0}
.hfa .notice.error{border-left-color:var(--bad);background:var(--bad-bg);color:#7a1212}
.hfa .notice .x{margin-left:auto;background:none;border:0;cursor:pointer;color:var(--ink-3);font-size:16px;line-height:1}
.hfa .box{background:#fff;border:1px solid var(--line)}
.hfa .box>header{display:flex;align-items:center;gap:8px;padding:0 12px;height:40px;border-bottom:1px solid var(--line);font-weight:900;font-size:12.5px;text-transform:uppercase;letter-spacing:.04em}
.hfa .box>header::before{content:"";width:4px;height:14px;background:var(--pink)}
.hfa .box.alt>header::before{background:var(--cyan)}
.hfa .box>header .tog{margin-left:auto;background:none;border:0;cursor:pointer;color:var(--ink-3);width:24px;height:24px;display:grid;place-items:center}
.hfa .box.closed>header{border-bottom:0}.hfa .box.closed>.in{display:none}.hfa .box.closed>header .tog svg{rotate:180deg}
.hfa .box>.in{padding:12px}
.hfa .dash{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px;align-items:start}
.hfa .col{display:grid;gap:16px}
.hfa .glance{display:grid;grid-template-columns:1fr 1fr;gap:8px 16px}
.hfa .glance a{display:flex;align-items:center;gap:8px;font-weight:500}
.hfa .glance b{font-variant-numeric:tabular-nums}
.hfa ul.plain{list-style:none;margin:0;padding:0}
.hfa .act li{display:grid;grid-template-columns:104px 1fr;gap:8px;padding:5px 0;border-bottom:1px solid #eeeff1}
.hfa .act li:last-child{border-bottom:0}
.hfa .act time{color:var(--ink-3);font-variant-numeric:tabular-nums}
.hfa .field{display:grid;gap:4px;margin-bottom:10px}.hfa .field>span{font-weight:600;font-size:12.5px;color:var(--ink-2)}
.hfa .help{color:var(--ink-3);font-size:12px}
.hfa .pill{display:inline-block;min-width:54px;text-align:center;font-weight:700;font-size:11.5px;padding:2px 6px;font-variant-numeric:tabular-nums}
.hfa .pill.good{background:var(--ok-bg);color:var(--ok)}.hfa .pill.mid{background:var(--warn-bg);color:var(--warn)}.hfa .pill.bad{background:var(--bad-bg);color:var(--bad)}
.hfa .toast{position:fixed;z-index:90;left:50%;bottom:20px;translate:-50% 0;background:var(--ink);color:#fff;padding:10px 16px;font-weight:600;box-shadow:0 6px 24px rgba(0,0,0,.25);max-width:calc(100% - 32px)}
.hfa .toast.error{background:var(--bad)}
@media (max-width:782px){
  .hfa .menu-toggle{display:inline-flex!important}
  .hfa .hide-sm{display:none!important}
  .hfa .topbar{white-space:nowrap;overflow:hidden}
  .hfa .brand span{font-size:15px}
  .hfa .side{position:fixed;z-index:45;top:56px;bottom:0;left:0;overflow-y:auto;translate:-100% 0;transition:translate .2s}
  .hfa .side.open{translate:0 0}
  .hfa .side .item.on>a::after{display:none}
  .hfa .main{padding:16px}
}
@media (prefers-reduced-motion:reduce){.hfa .side{transition:none}}
`;

/* ─── Đăng nhập ─── */
function LoginBox({ onDone }: { onDone: () => void }) {
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pw || busy) return;
    setBusy(true);
    setErr("");
    try {
      const res = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: email.trim(), password: pw }) });
      if (res.ok) return onDone();
      const d = await res.json().catch(() => ({}));
      setErr(d.error || "Mật khẩu không đúng");
    } catch {
      setErr("Mất kết nối, thử lại.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24, background: "#fafafa" }}>
      <form onSubmit={submit} className="box" style={{ width: "100%", maxWidth: 360 }}>
        <header>Đăng nhập quản trị</header>
        <div className="in" style={{ padding: 20, display: "grid", gap: 12 }}>
          <span style={{ fontFamily: '"Druk Wide", Inter, sans-serif', fontWeight: 900, fontSize: 22 }}>HI FRIENDS</span>
          <label className="field" htmlFor="adm-email" style={{ margin: 0 }}>
            <span>Email nhân viên</span>
            <input id="adm-email" className="input" style={{ height: 40 }} type="email" autoFocus autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
            <small className="help">Chủ sở hữu: bỏ trống email, chỉ nhập mật khẩu chủ.</small>
          </label>
          <label className="field" htmlFor="adm-pw" style={{ margin: 0 }}>
            <span>Mật khẩu</span>
            <input id="adm-pw" className="input" style={{ height: 40 }} type="password" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} />
          </label>
          {err && <p role="alert" style={{ color: "#c0262d", margin: 0 }}>{err}</p>}
          <button type="submit" className="btn primary" style={{ height: 40 }} disabled={busy || !pw}>{busy ? "Đang kiểm tra..." : "Đăng nhập"}</button>
        </div>
      </form>
    </div>
  );
}

/* ─── Khung chính ─── */
export default function AdminShell({ active, title, subtitle, actions, children }: {
  active: string;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const [auth, setAuth] = useState<"checking" | "in" | "out">("checking");
  const [me, setMe] = useState<Me | null>(null);
  const [counts, setCounts] = useState<{ franchise: number; booking: number }>({ franchise: 0, booking: 0 });
  const [toast, setToast] = useState<{ msg: string; kind: "ok" | "error" } | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const check = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/me", { cache: "no-store" });
      if (res.ok) setMe(await res.json());
      setAuth(res.ok ? "in" : "out");
    } catch {
      setAuth("out");
    }
  }, []);

  const refreshCounts = useCallback(async () => {
    try {
      const [f, b] = await Promise.all(["franchise", "booking"].map((k) => fetch(`/api/admin/leads?kind=${k}&count=1`, { cache: "no-store" }).then((r) => (r.ok ? r.json() : { open: 0 }))));
      setCounts({ franchise: f.open ?? 0, booking: b.open ?? 0 });
    } catch {
      /* bỏ qua */
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- tải dữ liệu khi mở trang
    check();
    // Giữ phiên đăng nhập khi đang mở trang (token tự hết hạn sau 30 phút không gia hạn)
    const t = setInterval(check, 10 * 60 * 1000);
    return () => clearInterval(t);
  }, [check]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- tải dữ liệu khi mở trang
    if (auth === "in") refreshCounts();
  }, [auth, refreshCounts]);

  const notify: Toast = useCallback((msg, kind = "ok") => {
    setToast({ msg, kind });
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), kind === "error" ? 7000 : 3000);
  }, []);

  const onError = useCallback((e: unknown) => {
    const msg = e instanceof Error ? e.message : "Có lỗi xảy ra";
    if (e instanceof AuthError) setAuth("out");
    notify(msg, "error");
  }, [notify]);

  const logout = async () => {
    await fetch("/api/admin/logout", { method: "POST" }).catch(() => {});
    setAuth("out");
  };

  return (
    <div className="hfa">
      <style>{CSS}</style>
      {auth === "checking" && <div style={{ padding: 40, color: "#6b6e76" }}>Đang tải...</div>}
      {auth === "out" && <LoginBox onDone={() => { setAuth("checking"); check(); }} />}
      {auth === "in" && (
        <AdminCtx.Provider value={{ notify, onError, refreshCounts, me }}>
          <div className="topbar">
            <button type="button" className="menu-toggle" aria-label="Mở menu" aria-expanded={menuOpen} onClick={() => setMenuOpen((v) => !v)}><Icon name="menu" size={18} /></button>
            <Link className="brand" href="/admin" aria-label="Hi Friends quản trị"><span>HI FRIENDS</span></Link>
            <a href="/" target="_blank" rel="noopener" className="hide-sm">Xem trang</a>
            <a href="/admin/bai-viet#/bai-viet/moi">+ Thêm mới</a>
            <span className="spacer" />
            <span className="hide-sm" style={{ padding: "0 10px" }}>Xin chào, {me?.name || "Admin"}{me && me.roleLabel !== me.name ? ` · ${me.roleLabel}` : ""}{me?.branch ? ` (${me.branch})` : ""}</span>
            <button type="button" onClick={logout}>Đăng xuất</button>
          </div>
          <div className="shell">
            <aside className={`side ${menuOpen ? "open" : ""}`}>
              <nav aria-label="Menu quản trị">
                {MENU.map((m, i) => {
                  if ("sep" in m) return <div key={i} className="sep" />;
                  if ("phase" in m) return <div key={i} className="phase">{m.phase}</div>;
                  if (m.roles && me && !m.roles.includes(me.role)) return null;
                  const on = m.key === active;
                  const badge = m.badge ? counts[m.badge] : 0;
                  if (m.soon) {
                    return (
                      <div key={m.key} className="item soon">
                        <span title="Mục này sẽ có ở giai đoạn sau"><Icon name={m.icon} /><span>{m.label}</span><span className="soon-tag">Sắp có</span></span>
                      </div>
                    );
                  }
                  return (
                    <div key={m.key} className={`item ${on ? "on" : ""}`}>
                      <Link href={m.href!} onClick={() => setMenuOpen(false)} aria-current={on ? "page" : undefined}>
                        <Icon name={m.icon} /><span>{m.label}</span>{badge > 0 && <span className="badge">{badge}</span>}
                      </Link>
                      {on && m.sub && (
                        <div className="sub">{m.sub.map(([href, label]) => <a key={href} href={href}>{label}</a>)}</div>
                      )}
                    </div>
                  );
                })}
              </nav>
            </aside>
            <main className="main">
              <div className="head">
                <Headline text={title} />
                {actions && <div className="actions">{actions}</div>}
                {subtitle && <p className="sub-title">{subtitle}</p>}
              </div>
              {children}
            </main>
          </div>
          {toast && <div role="status" className={`toast ${toast.kind === "error" ? "error" : ""}`}>{toast.msg}</div>}
        </AdminCtx.Provider>
      )}
    </div>
  );
}

/** Tiêu đề kiểu headline của web: dấu sao hồng + khung xanh. */
export function Headline({ text }: { text: string }) {
  return (
    <h1 className="hl-title">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/sao-hong-hf.png" alt="" aria-hidden="true" />
      <span className="hl">{text}</span>
    </h1>
  );
}

/** Hộp (metabox) có thể thu gọn. */
export function Box({ title, alt, children, flush }: { title: string; alt?: boolean; children: ReactNode; flush?: boolean }) {
  const [closed, setClosed] = useState(false);
  return (
    <section className={`box ${alt ? "alt" : ""} ${closed ? "closed" : ""}`}>
      <header>
        {title}
        <button type="button" className="tog" aria-label={closed ? "Mở rộng" : "Thu gọn"} aria-expanded={!closed} onClick={() => setClosed((v) => !v)}><Icon name="up" size={16} /></button>
      </header>
      <div className="in" style={flush ? { padding: 0 } : undefined}>{children}</div>
    </section>
  );
}

/* ─── Mảnh giao diện dùng chung cho 2 màn data (góc vuông theo bản duyệt) ─── */

export const btn = "btn";
export const btnPrimary = "btn primary";
export const field = "input";

export function Pill({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      style={{ height: 30, padding: "0 12px", border: `1px solid ${on ? "#000" : "#dcdde1"}`, background: on ? "#000" : "#fff", color: on ? "#fff" : "#333", fontWeight: 700, fontSize: 12, cursor: "pointer" }}
    >
      {children}
    </button>
  );
}

export function Kpi({ label, value, tone }: { label: string; value: number | string; tone?: string }) {
  return (
    <div style={{ background: "#fff", border: "1px solid #dcdde1", padding: 14, display: "flex", flexDirection: "column", gap: 2 }}>
      <span style={{ fontSize: 11.5, color: "#6b6e76", textTransform: "uppercase", letterSpacing: ".04em", fontWeight: 700 }}>{label}</span>
      <strong style={{ fontSize: 26, fontWeight: 900, color: tone }}>{value}</strong>
    </div>
  );
}

const STATUS_STYLE: Record<string, [string, string]> = {
  "Mới": ["#ffe4f1", "#8a0f4e"],
  "Đã liên hệ": ["#e0f6fd", "#04506a"],
  "Đã xác nhận": ["#e0f6fd", "#04506a"],
  "Hẹn gặp": ["#fff1d6", "#6b4400"],
  "Đã ký": ["#dcfce7", "#14532d"],
  "Đã đến": ["#dcfce7", "#14532d"],
};

export function StatusBadge({ status }: { status: string }) {
  const [bg, fg] = STATUS_STYLE[status] ?? ["#ececec", "#444"];
  return <span style={{ display: "inline-block", padding: "2px 8px", fontSize: 11.5, fontWeight: 700, background: bg, color: fg }}>{status}</span>;
}

export function Notice({ children, tone = "warn" }: { children: ReactNode; tone?: "warn" | "error" | "ok" | "info" }) {
  return <div role={tone === "error" ? "alert" : "status"} className={`notice ${tone === "ok" ? "" : tone}`}>{children}</div>;
}

/** Bỏ dấu tiếng Việt để tìm kiếm không phân biệt dấu. */
export function fold(s: string | null | undefined): string {
  return (s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/gi, "d").toLowerCase();
}

export function fmtDateTime(iso: string | null | undefined): string {
  if (!iso) return "";
  return new Date(iso).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export function fmtDate(ymd: string | null | undefined): string {
  if (!ymd) return "";
  const [y, m, d] = ymd.split("-");
  return `${d}/${m}/${y}`;
}

export function todayVN(): string {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Ho_Chi_Minh" });
}

export type HistoryItem = { at: string; by: string; action: string };
