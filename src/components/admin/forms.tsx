"use client";
// Mảnh dùng chung cho các màn cài đặt website trong admin (26/11/2026): tải/lưu 1 mục, ô nhập, chọn ảnh từ thư viện.
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { AuthError } from "./api";
import { useAdmin } from "./AdminShell";
import MediaLibrary from "./MediaLibrary";

export type SiteKey = "branches" | "notices" | "site" | "home" | "pages" | "menu" | "redirects";

async function call<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...init, cache: "no-store" });
  const d = await res.json().catch(() => ({}));
  if (res.status === 401) throw new AuthError(d.error ?? "Phiên đăng nhập đã hết.");
  if (!res.ok) throw new Error(d.error ?? `Lỗi ${res.status}`);
  return d as T;
}
export const adminCall = call;

/** Tải 1 mục cài đặt, sửa trong bộ nhớ, bấm Lưu thì gửi lên. */
export function useSiteDoc<T>(key: SiteKey) {
  const { notify, onError } = useAdmin();
  const [data, setData] = useState<T | null>(null);
  const [saved, setSaved] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const r = await call<{ data: T; saved: boolean }>(`/api/admin/site/${key}`);
      setData(r.data);
      setSaved(r.saved);
      setDirty(false);
    } catch (e) {
      onError(e);
    }
  }, [key, onError]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- tải dữ liệu khi mở trang
    load();
  }, [load]);

  // Cảnh báo khi rời trang còn thay đổi chưa lưu
  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  const update = useCallback((fn: (d: T) => T) => {
    setData((d) => (d ? fn(d) : d));
    setDirty(true);
  }, []);

  const save = useCallback(async (override?: unknown) => {
    setSaving(true);
    try {
      const r = await call<{ data: T }>(`/api/admin/site/${key}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: override ?? data }),
      });
      setData(r.data);
      setSaved(true);
      setDirty(false);
      notify("Đã lưu. Trang web cập nhật trong vài giây.");
      return true;
    } catch (e) {
      onError(e);
      return false;
    } finally {
      setSaving(false);
    }
  }, [key, data, notify, onError]);

  return { data, setData, update, save, saving, dirty, saved, reload: load };
}

/* ─── Ô nhập ─── */

export function Field({ label, help, children, wide }: { label: string; help?: ReactNode; children: ReactNode; wide?: boolean }) {
  return (
    <label className="field" style={wide ? { gridColumn: "1 / -1" } : undefined}>
      <span>{label}</span>
      {children}
      {help && <small className="help">{help}</small>}
    </label>
  );
}

export function Text({ value, onChange, placeholder, type = "text", maxLength }: { value: string | undefined; onChange: (v: string) => void; placeholder?: string; type?: string; maxLength?: number }) {
  return <input className="input" style={{ width: "100%" }} type={type} value={value ?? ""} placeholder={placeholder} maxLength={maxLength} onChange={(e) => onChange(e.target.value)} />;
}

export function Area({ value, onChange, rows = 3, placeholder, maxLength }: { value: string | undefined; onChange: (v: string) => void; rows?: number; placeholder?: string; maxLength?: number }) {
  return <textarea className="input" style={{ width: "100%" }} rows={rows} value={value ?? ""} placeholder={placeholder} maxLength={maxLength} onChange={(e) => onChange(e.target.value)} />;
}

export function Grid({ children, cols = 2 }: { children: ReactNode; cols?: number }) {
  return <div style={{ display: "grid", gridTemplateColumns: `repeat(auto-fit, minmax(${cols >= 3 ? 200 : 260}px, 1fr))`, gap: "4px 16px" }}>{children}</div>;
}

/** Thanh lưu dính dưới màn hình. */
export function SaveBar({ dirty, saving, onSave, onReset, note }: { dirty: boolean; saving: boolean; onSave: () => void; onReset?: () => void; note?: ReactNode }) {
  return (
    <div style={{ position: "sticky", bottom: 0, zIndex: 20, background: "#fff", borderTop: "1px solid #dcdde1", padding: "10px 0", marginTop: 16, display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
      <button type="button" className="btn primary" onClick={onSave} disabled={saving || !dirty}>{saving ? "Đang lưu..." : "Lưu thay đổi"}</button>
      {onReset && <button type="button" className="btn" onClick={onReset} disabled={saving || !dirty}>Huỷ thay đổi</button>}
      <span className="help">{dirty ? "Có thay đổi chưa lưu." : "Không có thay đổi."} {note}</span>
    </div>
  );
}

/** Nút nhỏ (lên / xuống / xoá) cho danh sách. */
export function RowTools({ onUp, onDown, onRemove, upDisabled, downDisabled }: { onUp?: () => void; onDown?: () => void; onRemove?: () => void; upDisabled?: boolean; downDisabled?: boolean }) {
  const b = "btn sm";
  return (
    <span style={{ display: "inline-flex", gap: 4 }}>
      {onUp && <button type="button" className={b} style={{ height: 28, padding: "0 8px" }} onClick={onUp} disabled={upDisabled} aria-label="Lên">↑</button>}
      {onDown && <button type="button" className={b} style={{ height: 28, padding: "0 8px" }} onClick={onDown} disabled={downDisabled} aria-label="Xuống">↓</button>}
      {onRemove && <button type="button" className={b} style={{ height: 28, padding: "0 8px", color: "#c0262d" }} onClick={onRemove} aria-label="Xoá">Xoá</button>}
    </span>
  );
}

export function move<T>(list: T[], i: number, d: -1 | 1): T[] {
  const j = i + d;
  if (j < 0 || j >= list.length) return list;
  const out = list.slice();
  [out[i], out[j]] = [out[j], out[i]];
  return out;
}

/** Ô ảnh: xem trước + dán link + chọn từ Thư viện (ảnh có sẵn của web hoặc ảnh tải lên). */
export function ImageField({ value, onChange, label = "Ảnh", help }: { value: string | undefined; onChange: (v: string) => void; label?: string; help?: ReactNode }) {
  const { notify, onError } = useAdmin();
  const [open, setOpen] = useState(false);
  return (
    <div className="field">
      <span>{label}</span>
      <div style={{ display: "flex", gap: 10, alignItems: "flex-start", flexWrap: "wrap" }}>
        <div style={{ width: 120, aspectRatio: "4/3", background: "#f0f0f2", border: "1px solid #dcdde1", flexShrink: 0, overflow: "hidden" }}>
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : (
            <span className="help" style={{ display: "grid", placeItems: "center", height: "100%" }}>Chưa có ảnh</span>
          )}
        </div>
        <div style={{ flex: 1, minWidth: 200, display: "grid", gap: 6 }}>
          <input className="input" style={{ width: "100%" }} value={value ?? ""} placeholder="/images/... hoặc https://..." onChange={(e) => onChange(e.target.value)} aria-label={`${label}: đường dẫn`} />
          <span style={{ display: "flex", gap: 6 }}>
            <button type="button" className="btn sm" style={{ height: 28 }} onClick={() => setOpen(true)}>Chọn từ thư viện</button>
            {value && <button type="button" className="btn sm" style={{ height: 28 }} onClick={() => onChange("")}>Bỏ ảnh</button>}
          </span>
          {help && <small className="help">{help}</small>}
        </div>
      </div>
      {open && (
        <MediaLibrary
          notify={notify}
          onError={onError}
          onClose={() => setOpen(false)}
          onPick={(it) => { onChange(it.url); setOpen(false); }}
        />
      )}
    </div>
  );
}

export function Loading() {
  return <p className="help" style={{ padding: 20 }}>Đang tải...</p>;
}
