"use client";
// Kho 2: DATA ĐẶT CHỖ CHƠI GAME (khách chơi). Kho riêng, không gộp với data nhượng quyền.
import { useCallback, useEffect, useMemo, useState } from "react";
import AdminShell, { btn, btnPrimary, field, Pill, Kpi, StatusBadge, Notice, fold, fmtDateTime, fmtDate, todayVN, type HistoryItem } from "@/components/admin/AdminShell";

type Booking = {
  id: number; created_at: string; name: string; phone: string; email: string | null; form: string;
  page: string | null; branch: string | null; zone: string | null; machines: number | null;
  visit_date: string | null; visit_time: string | null; message: string | null;
  utm_source: string | null; utm_campaign: string | null; status: string; note: string | null; history: HistoryItem[];
};

const BRANCHES = ["Hồng Lạc", "Tô Hiệu", "Song Hành", "Tỉnh Lộ 10"];
const STATUSES = ["Mới", "Đã xác nhận", "Đã đến", "Không đến", "Huỷ"];

export default function DataDatChoPage() {
  const [rows, setRows] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [branch, setBranch] = useState("");
  const [day, setDay] = useState(todayVN());
  const [allDays, setAllDays] = useState(false);
  const [view, setView] = useState<"list" | "timeline">("list");
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [openId, setOpenId] = useState<number | null>(null);
  const [storage, setStorage] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/leads?kind=booking", { cache: "no-store" });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "Không tải được dữ liệu");
      setRows(d.rows);
      setStorage(d.storage ?? "");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không tải được dữ liệu");
    } finally {
      setLoading(false);
    }
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- tải dữ liệu khi mở trang
  useEffect(() => { load(); }, [load]);

  // Lọc theo chi nhánh + ngày đến (tin nhắn không có ngày đến thì hiện ở "Tất cả các ngày")
  const scoped = useMemo(() => rows.filter((r) =>
    (!branch || r.branch === branch) && (allDays || r.visit_date === day),
  ), [rows, branch, day, allDays]);

  const list = useMemo(() => {
    const fq = fold(q.trim());
    return scoped
      .filter((r) => (!status || r.status === status) && (!fq || fold(`${r.name} ${r.phone} ${r.email ?? ""}`).includes(fq)))
      .sort((a, b) => (a.visit_date ?? "").localeCompare(b.visit_date ?? "") || (a.visit_time ?? "").localeCompare(b.visit_time ?? ""));
  }, [scoped, status, q]);

  const noDate = rows.filter((r) => !r.visit_date && r.status === "Mới" && (!branch || r.branch === branch)).length;

  const setRowStatus = async (r: Booking, s: string) => {
    setBusyId(r.id);
    try {
      const res = await fetch("/api/admin/leads", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "booking", id: r.id, status: s }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "Lưu không được");
      setRows((rs) => rs.map((x) => (x.id === r.id ? d.row : x)));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lưu không được");
    } finally {
      setBusyId(null);
    }
  };

  const hours = useMemo(() => Array.from(new Set(list.map((r) => r.visit_time || "Chưa rõ giờ"))).sort(), [list]);
  const csv = `/api/admin/leads?kind=booking&format=csv${branch ? `&branch=${encodeURIComponent(branch)}` : ""}${allDays ? "" : `&day=${day}`}`;

  return (
    <AdminShell
      active="booking"
      title="Data đặt chỗ chơi game"
      subtitle="Khách đặt chỗ / giữ máy và nhắn tin về chơi game. Kho riêng, không gộp với data nhượng quyền."
      actions={
        <>
          <button type="button" className={btn} onClick={load} disabled={loading}>{loading ? "Đang tải..." : "Tải lại"}</button>
          <a className={btn} href="/api/admin/leads?kind=booking&format=json">Tải bản sao lưu</a>
          <a className={btnPrimary} href={csv}>Xuất Excel (CSV)</a>
        </>
      }
    >
      {error && <Notice tone="error">{error}</Notice>}
      {storage === "file" && (
        <Notice>Data đang lưu trong file trên máy chủ (thư mục <code>data/</code> của web). Nhớ bấm <strong>Tải bản sao lưu</strong> định kỳ và không xoá thư mục <code>data/</code> khi cập nhật web.</Notice>
      )}
      {noDate > 0 && (
        <Notice>Có <strong>{noDate}</strong> tin nhắn chơi game mới chưa có ngày đến (gửi từ trang Liên hệ). Bật &quot;Tất cả các ngày&quot; để xem.</Notice>
      )}

      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Chi nhánh">
        <Pill on={!branch} onClick={() => setBranch("")}>Tất cả chi nhánh</Pill>
        {BRANCHES.map((b) => <Pill key={b} on={branch === b} onClick={() => setBranch(b)}>{b}</Pill>)}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Kpi label={allDays ? "Tổng đặt chỗ" : `Đặt chỗ ngày ${fmtDate(day)}`} value={scoped.length} />
        <Kpi label="Chờ xác nhận" value={scoped.filter((r) => r.status === "Mới").length} tone="#8a0f4e" />
        <Kpi label="Đã đến" value={scoped.filter((r) => r.status === "Đã đến").length} tone="#14532d" />
        <Kpi label="Không đến / Huỷ" value={scoped.filter((r) => r.status === "Không đến" || r.status === "Huỷ").length} />
      </div>

      <div className="bg-white border border-[#dcdde1] overflow-hidden">
        <div className="flex flex-wrap gap-2 items-center justify-between px-3.5 py-3 border-b border-[#dcdde1]">
          <div className="flex flex-wrap gap-1.5 items-center">
            <Pill on={view === "list"} onClick={() => setView("list")}>Danh sách</Pill>
            <Pill on={view === "timeline"} onClick={() => setView("timeline")}>Theo khung giờ</Pill>
            <label htmlFor="f-day" className="sr-only">Ngày đến</label>
            <input id="f-day" type="date" className={field} value={day} disabled={allDays} onChange={(e) => setDay(e.target.value || todayVN())} />
            <label className="inline-flex items-center gap-1.5 text-[13px]"><input type="checkbox" checked={allDays} onChange={(e) => setAllDays(e.target.checked)} />Tất cả các ngày</label>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <label htmlFor="f-st" className="sr-only">Trạng thái</label>
            <select id="f-st" className={field} value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">Mọi trạng thái</option>
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
            <label htmlFor="f-q" className="sr-only">Tìm</label>
            <input id="f-q" type="search" className={field} placeholder="Tìm tên, SĐT..." value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>

        {view === "list" ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] border-collapse">
              <thead>
                <tr className="text-left text-[12px] uppercase tracking-[0.04em] text-[#666]">
                  <th className="px-3 py-2.5 font-semibold border-b border-[#dcdde1]">Khách</th>
                  <th className="px-3 py-2.5 font-semibold border-b border-[#dcdde1]">Chi nhánh</th>
                  <th className="px-3 py-2.5 font-semibold border-b border-[#dcdde1]">Khu máy</th>
                  <th className="px-3 py-2.5 font-semibold border-b border-[#dcdde1]">Số máy</th>
                  <th className="px-3 py-2.5 font-semibold border-b border-[#dcdde1]">Ngày giờ đến</th>
                  <th className="px-3 py-2.5 font-semibold border-b border-[#dcdde1]">Trạng thái</th>
                  <th className="px-3 py-2.5 font-semibold border-b border-[#dcdde1] text-right">Xử lý</th>
                </tr>
              </thead>
              <tbody>
                {!loading && list.length === 0 && (
                  <tr><td colSpan={7} className="px-3 py-10 text-center text-[#666]">{rows.length ? "Không có đặt chỗ khớp bộ lọc." : "Chưa có đặt chỗ nào. Đặt chỗ mới từ trang các chi nhánh sẽ hiện ở đây."}</td></tr>
                )}
                {list.map((r) => (
                  <BookingRow key={r.id} r={r} busy={busyId === r.id} open={openId === r.id}
                    onToggle={() => setOpenId(openId === r.id ? null : r.id)}
                    onStatus={(s) => setRowStatus(r, s)}
                    onSaved={(row) => setRows((rs) => rs.map((x) => (x.id === row.id ? row : x)))} />
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-3.5 flex flex-col">
            {list.length === 0 && <p className="text-[#666] py-6 text-center">Không có đặt chỗ khớp bộ lọc.</p>}
            {hours.map((h) => (
              <div key={h} className="flex gap-3 items-start border-t border-[#f0f0f0] py-2">
                <span className="w-24 shrink-0 font-semibold text-[#666] pt-1">{h}</span>
                <div className="flex flex-wrap gap-1.5">
                  {list.filter((r) => (r.visit_time || "Chưa rõ giờ") === h).map((r) => (
                    <span key={r.id} className="inline-flex items-center gap-2 bg-[#fafafa] border border-[#dcdde1] pl-3 pr-1 py-1">
                      <span><strong>{r.name}</strong> · {r.branch ?? "?"} · {r.zone ?? "?"}{r.machines ? ` · ${r.machines} máy` : ""}{allDays && r.visit_date ? ` · ${fmtDate(r.visit_date)}` : ""}</span>
                      <StatusBadge status={r.status} />
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <p className="m-0 text-[#666]">Mỗi đặt chỗ mới được báo Telegram vào nhóm của đúng chi nhánh (khi đã cấu hình bot).</p>
    </AdminShell>
  );
}

function BookingRow({ r, busy, open, onToggle, onStatus, onSaved }: {
  r: Booking; busy: boolean; open: boolean; onToggle: () => void; onStatus: (s: string) => void; onSaved: (row: Booking) => void;
}) {
  const [note, setNote] = useState(r.note ?? "");
  const [saving, setSaving] = useState(false);
  const saveNote = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/leads", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "booking", id: r.id, note }) });
      const d = await res.json();
      if (res.ok) onSaved(d.row);
    } finally {
      setSaving(false);
    }
  };
  const quick = "h-7 px-2.5 border border-[#d4d4d4] bg-white text-[12px] font-semibold hover:border-black disabled:opacity-40";
  return (
    <>
      <tr className="border-t border-[#f0f0f0]">
        <td className="px-3 py-3">
          <button type="button" onClick={onToggle} aria-expanded={open} className="font-bold text-black underline underline-offset-2 text-left">{r.name}</button>
          <div className="text-[#666]"><a className="underline" href={`tel:${r.phone}`}>{r.phone}</a></div>
        </td>
        <td className="px-3 py-3 text-[#333]">{r.branch ?? "—"}</td>
        <td className="px-3 py-3 text-[#333]">{r.zone ?? "—"}</td>
        <td className="px-3 py-3 text-[#333]">{r.machines ?? "—"}</td>
        <td className="px-3 py-3 text-[#333] whitespace-nowrap">{r.visit_date ? `${fmtDate(r.visit_date)} ${r.visit_time ?? ""}` : <span className="text-[#666]">{r.form}</span>}</td>
        <td className="px-3 py-3"><StatusBadge status={r.status} /></td>
        <td className="px-3 py-3 text-right whitespace-nowrap">
          <span className="inline-flex gap-1">
            <button type="button" className={quick} disabled={busy || r.status === "Đã xác nhận"} onClick={() => onStatus("Đã xác nhận")}>Xác nhận</button>
            <button type="button" className={quick} disabled={busy || r.status === "Đã đến"} onClick={() => onStatus("Đã đến")}>Đã đến</button>
            <button type="button" className={quick} disabled={busy || r.status === "Không đến"} onClick={() => onStatus("Không đến")}>Không đến</button>
            <button type="button" className={quick} disabled={busy || r.status === "Huỷ"} onClick={() => onStatus("Huỷ")}>Huỷ</button>
          </span>
        </td>
      </tr>
      {open && (
        <tr className="bg-[#fafafa]">
          <td colSpan={7} className="px-3 py-3">
            <div className="flex flex-wrap gap-6">
              <div className="flex flex-col gap-1 text-[#333] min-w-[240px]">
                {r.email && <span>Email: {r.email}</span>}
                <span>Form: {r.form}</span>
                <span>Gửi lúc: {fmtDateTime(r.created_at)}</span>
                {r.utm_source && <span>Nguồn: {r.utm_source}{r.utm_campaign ? ` / ${r.utm_campaign}` : ""}</span>}
                {r.message && <span className="whitespace-pre-wrap">Khách ghi chú: {r.message}</span>}
              </div>
              <div className="flex flex-col gap-1.5 flex-1 min-w-[260px]">
                <label htmlFor={`n-${r.id}`} className="font-semibold">Ghi chú nội bộ</label>
                <textarea id={`n-${r.id}`} className={`${field} h-16 py-2`} value={note} onChange={(e) => setNote(e.target.value)} />
                <button type="button" className={`${btnPrimary} self-start`} onClick={saveNote} disabled={saving}>{saving ? "Đang lưu..." : "Lưu ghi chú"}</button>
              </div>
              <div className="flex flex-col gap-1 text-[#666] min-w-[240px]">
                <strong className="text-black">Lịch sử</strong>
                {(r.history ?? []).slice().reverse().map((h, i) => <span key={i}>{fmtDateTime(h.at)} · {h.by}: {h.action}</span>)}
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
