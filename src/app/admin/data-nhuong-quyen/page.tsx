"use client";
// Kho 1: DATA NHƯỢNG QUYỀN (nhà đầu tư). Kho riêng, không gộp với data đặt chỗ chơi game.
import { useCallback, useEffect, useMemo, useState } from "react";
import AdminShell, { btn, btnPrimary, field, Pill, Kpi, StatusBadge, Notice, fold, fmtDateTime, fmtDate, todayVN, type HistoryItem } from "@/components/admin/AdminShell";

type Lead = {
  id: number; created_at: string; name: string; phone: string | null; email: string | null;
  form: string; page: string | null; model: string | null; area: string | null; budget: string | null;
  company: string | null; message: string | null; utm_source: string | null; utm_medium: string | null;
  utm_campaign: string | null; landing_page: string | null; status: string; owner: string | null;
  callback_date: string | null; note: string | null; history: HistoryItem[];
};

const STATUSES = ["Mới", "Đã liên hệ", "Hẹn gặp", "Đã ký", "Không phù hợp", "Không liên lạc được"];

export default function DataNhuongQuyenPage() {
  const [rows, setRows] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("Tất cả");
  const [source, setSource] = useState("");
  const [q, setQ] = useState("");
  const [selId, setSelId] = useState<number | null>(null);
  const [storage, setStorage] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/leads?kind=franchise", { cache: "no-store" });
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

  const sources = useMemo(() => Array.from(new Set(rows.map((r) => r.utm_source || "Trực tiếp / không rõ"))).sort(), [rows]);

  const list = useMemo(() => {
    const fq = fold(q.trim());
    return rows.filter((r) =>
      (tab === "Tất cả" || r.status === tab) &&
      (!source || (r.utm_source || "Trực tiếp / không rõ") === source) &&
      (!fq || fold(`${r.name} ${r.phone ?? ""} ${r.email ?? ""} ${r.area ?? ""}`).includes(fq)),
    );
  }, [rows, tab, source, q]);

  // eslint-disable-next-line react-hooks/purity -- tải dữ liệu khi mở trang
  const now = Date.now();
  const month = todayVN().slice(0, 7);
  const kNew = rows.filter((r) => r.status === "Mới").length;
  const kLate = rows.filter((r) => r.status === "Mới" && now - new Date(r.created_at).getTime() > 24 * 3600 * 1000).length;
  const kMeet = rows.filter((r) => r.status === "Hẹn gặp").length;
  const kSigned = rows.filter((r) => r.status === "Đã ký" && (r.history ?? []).some((h) => h.action.includes("→ Đã ký") && h.at.slice(0, 7) === month)).length;
  const callbacksToday = rows.filter((r) => r.callback_date && r.callback_date <= todayVN() && !["Đã ký", "Không phù hợp"].includes(r.status));

  const sel = rows.find((r) => r.id === selId) ?? null;

  return (
    <AdminShell
      active="franchise"
      title="Data nhượng quyền"
      subtitle="Nhà đầu tư để lại thông tin trên web. Kho riêng, không gộp với data đặt chỗ chơi game."
      actions={
        <>
          <button type="button" className={btn} onClick={load} disabled={loading}>{loading ? "Đang tải..." : "Tải lại"}</button>
          <a className={btn} href="/api/admin/leads?kind=franchise&format=json">Tải bản sao lưu</a>
          <a className={btnPrimary} href="/api/admin/leads?kind=franchise&format=csv">Xuất Excel (CSV)</a>
        </>
      }
    >
      {error && <Notice tone="error">{error}</Notice>}
      {storage === "file" && (
        <Notice>Data đang lưu trong file trên máy chủ (thư mục <code>data/</code> của web). Nhớ bấm <strong>Tải bản sao lưu</strong> định kỳ và không xoá thư mục <code>data/</code> khi cập nhật web.</Notice>
      )}
      {callbacksToday.length > 0 && (
        <Notice>Có <strong>{callbacksToday.length}</strong> lead hẹn gọi lại hôm nay hoặc đã quá hẹn: {callbacksToday.slice(0, 5).map((r) => r.name).join(", ")}{callbacksToday.length > 5 ? "…" : ""}</Notice>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Kpi label="Lead mới (chưa gọi)" value={kNew} tone="#8a0f4e" />
        <Kpi label="Quá 24h chưa xử lý" value={kLate} tone={kLate ? "#b32d2e" : undefined} />
        <Kpi label="Đang hẹn gặp / khảo sát" value={kMeet} />
        <Kpi label="Đã ký trong tháng" value={kSigned} tone="#14532d" />
      </div>

      <div className="bg-white border border-[#dcdde1] overflow-hidden">
        <div className="flex flex-wrap gap-2 items-center justify-between px-3.5 py-3 border-b border-[#dcdde1]">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Lọc theo trạng thái">
            {["Tất cả", ...STATUSES].map((s) => (
              <Pill key={s} on={tab === s} onClick={() => setTab(s)}>
                {s} <span className="opacity-60 font-normal">({s === "Tất cả" ? rows.length : rows.filter((r) => r.status === s).length})</span>
              </Pill>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5">
            <label htmlFor="f-src" className="sr-only">Nguồn</label>
            <select id="f-src" className={field} value={source} onChange={(e) => setSource(e.target.value)}>
              <option value="">Tất cả nguồn</option>
              {sources.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <label htmlFor="f-q" className="sr-only">Tìm</label>
            <input id="f-q" type="search" className={field} placeholder="Tìm tên, SĐT, khu vực..." value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>

        <div className="flex flex-wrap">
          <div className="flex-[999_1_560px] min-w-0 overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse">
              <thead>
                <tr className="text-left text-[12px] uppercase tracking-[0.04em] text-[#666]">
                  <th className="px-3 py-2.5 font-semibold border-b border-[#dcdde1]">Khách</th>
                  <th className="px-3 py-2.5 font-semibold border-b border-[#dcdde1]">Form</th>
                  <th className="px-3 py-2.5 font-semibold border-b border-[#dcdde1]">Khu vực / Ngân sách</th>
                  <th className="px-3 py-2.5 font-semibold border-b border-[#dcdde1]">Nguồn</th>
                  <th className="px-3 py-2.5 font-semibold border-b border-[#dcdde1]">Trạng thái</th>
                  <th className="px-3 py-2.5 font-semibold border-b border-[#dcdde1]">Gửi lúc</th>
                </tr>
              </thead>
              <tbody>
                {!loading && list.length === 0 && (
                  <tr><td colSpan={6} className="px-3 py-10 text-center text-[#666]">{rows.length ? "Không có lead khớp bộ lọc." : "Chưa có lead nào. Lead mới từ các form nhượng quyền trên web sẽ hiện ở đây."}</td></tr>
                )}
                {list.map((r) => (
                  <tr key={r.id} className={`border-t border-[#f0f0f0] align-top ${r.id === selId ? "bg-[#fafafa]" : ""}`}>
                    <td className="px-3 py-3">
                      <button type="button" onClick={() => setSelId(r.id)} className="font-bold text-black underline underline-offset-2 text-left">{r.name}</button>
                      <div className="text-[#666]">{[r.phone, r.email].filter(Boolean).join(" · ")}</div>
                    </td>
                    <td className="px-3 py-3 text-[#333]">{r.form}</td>
                    <td className="px-3 py-3 text-[#333]">{[r.area, r.budget].filter(Boolean).join(" · ") || "—"}</td>
                    <td className="px-3 py-3 text-[#333]">{r.utm_source || "Trực tiếp / không rõ"}{r.utm_campaign ? <div className="text-[#666]">{r.utm_campaign}</div> : null}</td>
                    <td className="px-3 py-3"><StatusBadge status={r.status} />{r.owner ? <div className="text-[#666] mt-1">{r.owner}</div> : null}</td>
                    <td className="px-3 py-3 text-[#333] whitespace-nowrap">{fmtDateTime(r.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <aside className="flex-[1_1_300px] max-w-[360px] max-md:max-w-none border-l border-[#dcdde1] bg-[#fafafa] p-4">
            {sel ? <LeadDetail key={sel.id} lead={sel} onSaved={(row) => setRows((rs) => rs.map((x) => (x.id === row.id ? row : x)))} /> : (
              <p className="text-[#666]">Bấm vào tên khách để xem chi tiết, đổi trạng thái, gán người phụ trách và ghi chú.</p>
            )}
          </aside>
        </div>
      </div>
    </AdminShell>
  );
}

function LeadDetail({ lead, onSaved }: { lead: Lead; onSaved: (row: Lead) => void }) {
  const [status, setStatus] = useState(lead.status);
  const [owner, setOwner] = useState(lead.owner ?? "");
  const [callback, setCallback] = useState(lead.callback_date ?? "");
  const [note, setNote] = useState(lead.note ?? "");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  const save = async () => {
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/leads", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "franchise", id: lead.id, status, owner, callback_date: callback || null, note }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "Lưu không được");
      onSaved(d.row);
      setMsg({ tone: "ok", text: "Đã lưu và ghi vào lịch sử." });
    } catch (e) {
      setMsg({ tone: "error", text: e instanceof Error ? e.message : "Lưu không được" });
    } finally {
      setBusy(false);
    }
  };

  const info: [string, string | null][] = [
    ["SĐT", lead.phone], ["Email", lead.email], ["Form", lead.form], ["Mô hình", lead.model],
    ["Khu vực đầu tư", lead.area], ["Ngân sách", lead.budget], ["Công ty", lead.company],
    ["Nguồn", [lead.utm_source, lead.utm_medium, lead.utm_campaign].filter(Boolean).join(" / ") || null],
    ["Trang vào đầu tiên", lead.landing_page], ["Trang gửi form", lead.page], ["Gửi lúc", fmtDateTime(lead.created_at)],
  ];

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <strong className="text-[15px]">{lead.name}</strong>
        <StatusBadge status={lead.status} />
      </div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[#333]">
        {info.filter(([, v]) => v).map(([k, v]) => (
          <div key={k} className="contents"><dt className="text-[#666]">{k}</dt><dd className="m-0 break-words">{k === "SĐT" ? <a className="underline" href={`tel:${v}`}>{v}</a> : v}</dd></div>
        ))}
      </dl>
      {lead.message && <div className="bg-white border border-[#dcdde1] p-3 whitespace-pre-wrap">{lead.message}</div>}

      <label htmlFor="d-st" className="font-semibold">Trạng thái</label>
      <select id="d-st" className={field} value={status} onChange={(e) => setStatus(e.target.value)}>
        {STATUSES.map((s) => <option key={s}>{s}</option>)}
      </select>
      <label htmlFor="d-ow" className="font-semibold">Người phụ trách</label>
      <input id="d-ow" className={field} value={owner} onChange={(e) => setOwner(e.target.value)} placeholder="Tên nhân viên" />
      <label htmlFor="d-cb" className="font-semibold">Hẹn gọi lại</label>
      <input id="d-cb" type="date" className={field} value={callback} onChange={(e) => setCallback(e.target.value)} />
      <label htmlFor="d-nt" className="font-semibold">Ghi chú nội bộ</label>
      <textarea id="d-nt" className={`${field} h-20 py-2`} value={note} onChange={(e) => setNote(e.target.value)} />
      <button type="button" className={btnPrimary} onClick={save} disabled={busy}>{busy ? "Đang lưu..." : "Lưu"}</button>
      {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}

      <div className="border-t border-[#dcdde1] pt-3 flex flex-col gap-1.5">
        <strong>Lịch sử</strong>
        {(lead.history ?? []).slice().reverse().map((h, i) => (
          <div key={i} className="text-[#666]"><span className="text-[#333]">{fmtDateTime(h.at)}</span> · {h.by}: {h.action}</div>
        ))}
        {lead.callback_date && <div className="text-[#666]">Hẹn gọi lại: {fmtDate(lead.callback_date)}</div>}
      </div>
    </div>
  );
}
