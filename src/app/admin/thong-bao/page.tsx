"use client";
// Thông báo trên web (26/11/2026): thanh trên cùng + popup ưu đãi, hẹn giờ bật/tắt theo giờ Việt Nam.
import AdminShell, { Box } from "@/components/admin/AdminShell";
import { Field, Grid, ImageField, Loading, RowTools, SaveBar, Text, move, useSiteDoc } from "@/components/admin/forms";
import { isNoticeLive, type Notice } from "@/lib/site-types";

const TONES: [Notice["tone"], string][] = [["pink", "Hồng"], ["cyan", "Xanh"], ["black", "Đen"]];
const PREVIEW: Record<Notice["tone"], React.CSSProperties> = {
  pink: { background: "#e92a90", color: "#fff" },
  cyan: { background: "#23c3f3", color: "#00222f" },
  black: { background: "#000", color: "#fff" },
};

function status(n: Notice): [string, string] {
  if (!n.active) return ["Đang tắt", "#6b6e76"];
  if (isNoticeLive(n)) return ["Đang hiện", "#1a7f45"];
  const vn = new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 16);
  if (n.start && vn < n.start) return ["Chờ tới giờ", "#8a4b00"];
  return ["Đã hết hạn", "#c0262d"];
}

export default function AdminNoticesPage() {
  return (
    <AdminShell active="notices" title="Thông báo" subtitle="Thanh thông báo trên cùng mọi trang (xoay vòng nếu có nhiều) và popup ưu đãi (mỗi khách chỉ thấy 1 lần).">
      <Body />
    </AdminShell>
  );
}

function Body() {
  const doc = useSiteDoc<Notice[]>("notices");
  if (!doc.data) return <Loading />;
  const list = doc.data;
  const set = (i: number, patch: Partial<Notice>) => doc.update((l) => l.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const add = (place: Notice["place"]) => doc.update((l) => [...l, { id: Math.random().toString(36).slice(2, 10), text: "", place, tone: "pink", active: false }]);

  return (
    <>
      {list.length === 0 && <div className="notice info">Chưa có thông báo nào. Bấm “+ Thanh thông báo” hoặc “+ Popup” để tạo.</div>}
      <div style={{ display: "grid", gap: 16 }}>
        {list.map((n, i) => {
          const [st, color] = status(n);
          return (
            <Box key={n.id} title={`${n.place === "popup" ? "Popup" : "Thanh thông báo"} ${i + 1}`} alt={i % 2 === 1}>
              <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", marginBottom: 10 }}>
                <label style={{ display: "inline-flex", gap: 6, alignItems: "center", fontWeight: 700 }}>
                  <input type="checkbox" checked={n.active} onChange={(e) => set(i, { active: e.target.checked })} /> Bật
                </label>
                <span style={{ fontWeight: 700, color }}>● {st}</span>
                <span style={{ marginLeft: "auto" }}><RowTools onUp={() => doc.update((l) => move(l, i, -1))} onDown={() => doc.update((l) => move(l, i, 1))} upDisabled={i === 0} downDisabled={i === list.length - 1} onRemove={() => { if (window.confirm("Xoá thông báo này?")) doc.update((l) => l.filter((_, j) => j !== i)); }} /></span>
              </div>
              <Grid>
                <Field label="Nội dung" wide help={`${n.text.length}/300 ký tự`}><Text value={n.text} onChange={(v) => set(i, { text: v })} maxLength={300} placeholder="VD: Double Day X2 giá trị nạp ngày 12/12 tại cả 4 chi nhánh" /></Field>
                <Field label="Vị trí">
                  <select className="input" value={n.place} onChange={(e) => set(i, { place: e.target.value as Notice["place"] })}>
                    <option value="bar">Thanh trên cùng</option>
                    <option value="popup">Popup giữa màn hình</option>
                  </select>
                </Field>
                <Field label="Màu">
                  <select className="input" value={n.tone} onChange={(e) => set(i, { tone: e.target.value as Notice["tone"] })}>
                    {TONES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                </Field>
                <Field label="Link khi bấm" help="Để trống nếu không cần nút"><Text value={n.href} onChange={(v) => set(i, { href: v })} placeholder="/tin-tuc/double-day-x2-gia-tri-nap-hi-friends" /></Field>
                <Field label="Chữ trên nút"><Text value={n.linkLabel} onChange={(v) => set(i, { linkLabel: v })} placeholder="Xem ngay" /></Field>
                <Field label="Bắt đầu hiện (giờ VN)" help="Trống = hiện ngay"><input className="input" type="datetime-local" value={n.start ?? ""} onChange={(e) => set(i, { start: e.target.value || undefined })} /></Field>
                <Field label="Kết thúc (giờ VN)" help="Trống = không hết hạn"><input className="input" type="datetime-local" value={n.end ?? ""} onChange={(e) => set(i, { end: e.target.value || undefined })} /></Field>
              </Grid>
              {n.place === "popup" && <ImageField label="Ảnh popup (tuỳ chọn)" value={n.image} onChange={(v) => set(i, { image: v })} />}
              <p className="help" style={{ margin: "8px 0 4px" }}>Xem trước:</p>
              <div style={{ ...PREVIEW[n.tone], padding: "8px 12px", textAlign: "center", fontWeight: 600 }}>
                {n.text || "(chưa có nội dung)"} {n.href && <u style={{ marginLeft: 6, fontWeight: 800 }}>{n.linkLabel || "Xem ngay"}</u>}
              </div>
            </Box>
          );
        })}
      </div>
      <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
        <button type="button" className="btn" onClick={() => add("bar")}>+ Thanh thông báo</button>
        <button type="button" className="btn" onClick={() => add("popup")}>+ Popup</button>
      </div>
      <SaveBar dirty={doc.dirty} saving={doc.saving} onSave={() => doc.save()} onReset={doc.reload} note="Thông báo đang bật và trong thời gian hẹn sẽ hiện trên web." />
    </>
  );
}
