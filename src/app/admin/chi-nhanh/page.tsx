"use client";
// Chi nhánh (26/11/2026): sửa thông tin, khu chơi + giá giờ, combo, ảnh của từng chi nhánh.
// Dữ liệu ban đầu = src/data/stores.ts. Lưu xong, trang Hệ thống HF, trang chi nhánh, khối chi nhánh ở trang chủ, Dự án, footer tự cập nhật.
import { useState } from "react";
import AdminShell, { Box, useAdmin } from "@/components/admin/AdminShell";
import { Area, Field, Grid, ImageField, Loading, RowTools, SaveBar, Text, move, useSiteDoc } from "@/components/admin/forms";
import type { Store } from "@/data/stores";

export default function AdminBranchesPage() {
  return (
    <AdminShell active="branch" title="Chi nhánh" subtitle="Thông tin hiển thị ở trang Hệ thống HF, trang từng chi nhánh, khối chi nhánh trang chủ, trang Dự án và chân trang.">
      <Body />
    </AdminShell>
  );
}

function Body() {
  const { me } = useAdmin();
  const doc = useSiteDoc<Store[]>("branches");
  const [sel, setSel] = useState(0);
  if (!doc.data) return <Loading />;
  const list = doc.data;
  const mineOnly = me?.role === "branch";
  const visible = list.map((s, i) => ({ s, i })).filter(({ s }) => !mineOnly || s.shortName === me?.branch || s.name === me?.branch);
  const cur = list[sel] && visible.some((v) => v.i === sel) ? sel : visible[0]?.i ?? 0;
  const s = list[cur];
  const set = (patch: Partial<Store>) => doc.update((l) => l.map((x, i) => (i === cur ? { ...x, ...patch } : x)));

  if (!s) return <div className="notice warn">Không có chi nhánh nào thuộc quyền của bạn.</div>;

  return (
    <>
      {!doc.saved && <div className="notice info">Đang hiển thị dữ liệu có sẵn trong mã nguồn web. Bấm Lưu thay đổi lần đầu để bắt đầu sửa trên trang admin.</div>}
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 14 }} role="tablist" aria-label="Chọn chi nhánh">
        {visible.map(({ s: b, i }) => (
          <button key={b.slug + i} type="button" role="tab" aria-selected={i === cur} className={i === cur ? "btn primary" : "btn"} onClick={() => setSel(i)}>{b.shortName || b.name}</button>
        ))}
        {!mineOnly && (
          <button type="button" className="btn" onClick={() => {
            doc.update((l) => [...l, { slug: `chi-nhanh-moi-${l.length + 1}`, name: "Hi Friends Gaming (chi nhánh mới)", shortName: "Chi nhánh mới", address: "", opened: "", signature: "", desc: "", facade: { src: "", alt: "" }, images: [], zones: [], combos: [] }]);
            setSel(list.length);
          }}>+ Thêm chi nhánh</button>
        )}
      </div>

      <div className="dash" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(420px, 1fr))" }}>
        <div className="col">
          <Box title="Thông tin chung">
            <Grid>
              <Field label="Tên đầy đủ"><Text value={s.name} onChange={(v) => set({ name: v })} /></Field>
              <Field label="Tên ngắn" help="Hiện trên nút chọn, chân trang (VD Hồng Lạc)"><Text value={s.shortName} onChange={(v) => set({ shortName: v })} /></Field>
              <Field label="Đường dẫn trang" help={`hifriends.vn/he-thong-2f/${s.slug}`}><Text value={s.slug} onChange={(v) => set({ slug: v.toLowerCase().replace(/[^a-z0-9-]/g, "") })} /></Field>
              <Field label="Khai trương"><Text value={s.opened} onChange={(v) => set({ opened: v })} placeholder="08/2023" /></Field>
              <Field label="Địa chỉ" wide><Text value={s.address} onChange={(v) => set({ address: v })} /></Field>
              <Field label="Giờ mở cửa" help="Để trống thì không hiện"><Text value={s.hours} onChange={(v) => set({ hours: v })} placeholder="8:00 – 24:00, cả tuần" /></Field>
              <Field label="Hotline chi nhánh" help="Trống = hotline chung"><Text value={s.hotline} onChange={(v) => set({ hotline: v })} /></Field>
              <Field label="Link Google Maps" help="Trống = tự tìm theo tên + địa chỉ" wide><Text value={s.mapUrl} onChange={(v) => set({ mapUrl: v })} placeholder="https://maps.app.goo.gl/..." /></Field>
              <Field label="Diện tích"><Text value={s.area} onChange={(v) => set({ area: v })} placeholder="300m²" /></Field>
              <Field label="Số lượng máy"><Text value={s.capacity} onChange={(v) => set({ capacity: v })} placeholder="60+" /></Field>
              <Field label="Khu chơi đặc trưng" wide><Text value={s.signature} onChange={(v) => set({ signature: v })} /></Field>
              <Field label="Mô tả ngắn" wide><Area value={s.desc} onChange={(v) => set({ desc: v })} rows={3} /></Field>
            </Grid>
          </Box>

          <Box title="Khu chơi & giá giờ" alt>
            {s.zones.map((z, zi) => (
              <div key={zi} style={{ borderBottom: "1px solid #eeeff1", padding: "8px 0", display: "grid", gap: 6 }}>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                  <input className="input" style={{ width: 150 }} aria-label="Tên khu" value={z.name} placeholder="Tên khu" onChange={(e) => set({ zones: s.zones.map((x, j) => (j === zi ? { ...x, name: e.target.value } : x)) })} />
                  <input className="input" style={{ width: 110 }} aria-label="Giá mỗi giờ" value={z.price} placeholder="9.000đ" onChange={(e) => set({ zones: s.zones.map((x, j) => (j === zi ? { ...x, price: e.target.value } : x)) })} />
                  <input className="input" style={{ width: 110 }} aria-label="Đơn vị" value={z.unit ?? ""} placeholder="/giờ (tuỳ chọn)" onChange={(e) => set({ zones: s.zones.map((x, j) => (j === zi ? { ...x, unit: e.target.value } : x)) })} />
                  <RowTools onUp={() => set({ zones: move(s.zones, zi, -1) })} onDown={() => set({ zones: move(s.zones, zi, 1) })} upDisabled={zi === 0} downDisabled={zi === s.zones.length - 1} onRemove={() => set({ zones: s.zones.filter((_, j) => j !== zi) })} />
                </div>
                <input className="input" style={{ width: "100%" }} aria-label="Cấu hình" value={(z.specs ?? []).join(" | ")} placeholder="Cấu hình, cách nhau bằng dấu | (VD: Intel i5-12400F | RTX 3060 8GB | RAM 32GB)" onChange={(e) => set({ zones: s.zones.map((x, j) => (j === zi ? { ...x, specs: e.target.value.split("|").map((t) => t.trim()) } : x)) })} />
              </div>
            ))}
            <button type="button" className="btn" style={{ marginTop: 8 }} onClick={() => set({ zones: [...s.zones, { name: "", price: "", specs: [] }] })}>+ Thêm khu chơi</button>
          </Box>

          <Box title="Combo">
            {s.combos.map((c, ci) => (
              <div key={ci} style={{ border: "1px solid #dcdde1", padding: 10, marginBottom: 10, display: "grid", gap: 6 }}>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                  <input className="input" style={{ width: 160, fontWeight: 700 }} aria-label="Tên combo" value={c.title} onChange={(e) => set({ combos: s.combos.map((x, j) => (j === ci ? { ...x, title: e.target.value } : x)) })} />
                  <input className="input" style={{ flex: 1, minWidth: 200 }} aria-label="Ghi chú combo" value={c.note ?? ""} placeholder="8h–13h · 5 giờ chơi, tặng 1 ly nước" onChange={(e) => set({ combos: s.combos.map((x, j) => (j === ci ? { ...x, note: e.target.value } : x)) })} />
                  <RowTools onRemove={() => set({ combos: s.combos.filter((_, j) => j !== ci) })} />
                </div>
                {c.items.map((it, ii) => (
                  <div key={ii} style={{ display: "flex", gap: 6 }}>
                    <input className="input" style={{ flex: 1 }} aria-label="Khu áp dụng" value={it.label} onChange={(e) => set({ combos: s.combos.map((x, j) => (j === ci ? { ...x, items: x.items.map((y, k) => (k === ii ? { ...y, label: e.target.value } : y)) } : x)) })} />
                    <input className="input" style={{ width: 110 }} aria-label="Giá" value={it.price} onChange={(e) => set({ combos: s.combos.map((x, j) => (j === ci ? { ...x, items: x.items.map((y, k) => (k === ii ? { ...y, price: e.target.value } : y)) } : x)) })} />
                    <RowTools onRemove={() => set({ combos: s.combos.map((x, j) => (j === ci ? { ...x, items: x.items.filter((_, k) => k !== ii) } : x)) })} />
                  </div>
                ))}
                <button type="button" className="btn sm" style={{ height: 28, justifySelf: "start" }} onClick={() => set({ combos: s.combos.map((x, j) => (j === ci ? { ...x, items: [...x.items, { label: "", price: "" }] } : x)) })}>+ Thêm dòng giá</button>
              </div>
            ))}
            <button type="button" className="btn" onClick={() => set({ combos: [...s.combos, { title: "Combo mới", items: [] }] })}>+ Thêm combo</button>
          </Box>
        </div>

        <div className="col">
          <Box title="Ảnh mặt tiền" alt>
            <ImageField label="Ảnh" value={s.facade.src} onChange={(v) => set({ facade: { ...s.facade, src: v } })} />
            <Field label="Mô tả ảnh (alt)"><Text value={s.facade.alt} onChange={(v) => set({ facade: { ...s.facade, alt: v } })} /></Field>
          </Box>
          <Box title={`Bộ sưu tập ảnh (${s.images.length})`}>
            {s.images.map((im, ii) => (
              <div key={ii} style={{ borderBottom: "1px solid #eeeff1", paddingBottom: 8, marginBottom: 8 }}>
                <ImageField label={`Ảnh ${ii + 1}`} value={im.src} onChange={(v) => set({ images: s.images.map((x, j) => (j === ii ? { ...x, src: v } : x)) })} />
                <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                  <input className="input" style={{ flex: 1 }} aria-label="Mô tả ảnh" value={im.alt} placeholder="Mô tả ảnh (alt)" onChange={(e) => set({ images: s.images.map((x, j) => (j === ii ? { ...x, alt: e.target.value } : x)) })} />
                  <RowTools onUp={() => set({ images: move(s.images, ii, -1) })} onDown={() => set({ images: move(s.images, ii, 1) })} upDisabled={ii === 0} downDisabled={ii === s.images.length - 1} onRemove={() => set({ images: s.images.filter((_, j) => j !== ii) })} />
                </div>
              </div>
            ))}
            <button type="button" className="btn" onClick={() => set({ images: [...s.images, { src: "", alt: "" }] })}>+ Thêm ảnh</button>
          </Box>
          {!mineOnly && list.length > 1 && (
            <Box title="Xoá chi nhánh" alt>
              <p className="help" style={{ marginTop: 0 }}>Xoá khỏi web (trang chi nhánh sẽ báo không tìm thấy). Nên thêm chuyển hướng 301 sang /he-thong-2f nếu xoá.</p>
              <button type="button" className="btn" style={{ color: "#c0262d" }} onClick={() => {
                if (!window.confirm(`Xoá chi nhánh "${s.name}" khỏi web? (chỉ có hiệu lực sau khi bấm Lưu)`)) return;
                doc.update((l) => l.filter((_, i) => i !== cur));
                setSel(0);
              }}>Xoá chi nhánh này</button>
            </Box>
          )}
        </div>
      </div>
      <SaveBar dirty={doc.dirty} saving={doc.saving} onSave={() => doc.save()} onReset={doc.reload} note={<a href={`/he-thong-2f/${s.slug}`} target="_blank" rel="noopener">Xem trang chi nhánh ↗</a>} />
    </>
  );
}
