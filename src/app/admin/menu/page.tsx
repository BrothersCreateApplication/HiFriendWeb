"use client";
// Menu (26/11/2026): menu đầu trang (máy tính + điện thoại) và các cột link chân trang.
import AdminShell, { Box } from "@/components/admin/AdminShell";
import { Loading, RowTools, SaveBar, move, useSiteDoc } from "@/components/admin/forms";
import type { MenuDoc, MenuLink } from "@/lib/site-types";

const PAGES = ["/gioi-thieu", "/he-thong-2f", "/esport", "/tin-tuc", "/tin-tuc/esport", "/doi-tac", "/diem-khac-biet", "/du-an", "/lien-he"];

export default function AdminMenuPage() {
  return (
    <AdminShell active="menu" title="Menu" subtitle="Menu đầu trang và các cột link chân trang. Bỏ chọn “Hiện” để ẩn tạm một mục.">
      <Body />
    </AdminShell>
  );
}

function LinkRows({ links, onChange, max = 12 }: { links: MenuLink[]; onChange: (l: MenuLink[]) => void; max?: number }) {
  return (
    <>
      <datalist id="hf-pages">{PAGES.map((p) => <option key={p} value={p} />)}</datalist>
      {links.map((l, i) => (
        <div key={i} style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap", padding: "6px 0", borderBottom: "1px solid #eeeff1", opacity: l.hidden ? 0.55 : 1 }}>
          <input className="input" style={{ width: 200 }} aria-label="Chữ hiển thị" value={l.label} placeholder="Chữ hiển thị" onChange={(e) => onChange(links.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} />
          <input className="input" style={{ flex: 1, minWidth: 180 }} aria-label="Đường dẫn" list="hf-pages" value={l.href} placeholder="/trang hoặc https://..." onChange={(e) => onChange(links.map((x, j) => (j === i ? { ...x, href: e.target.value } : x)))} />
          <label style={{ display: "inline-flex", gap: 4, alignItems: "center" }}><input type="checkbox" checked={!l.hidden} onChange={(e) => onChange(links.map((x, j) => (j === i ? { ...x, hidden: !e.target.checked } : x)))} /> Hiện</label>
          <RowTools onUp={() => onChange(move(links, i, -1))} onDown={() => onChange(move(links, i, 1))} upDisabled={i === 0} downDisabled={i === links.length - 1} onRemove={() => onChange(links.filter((_, j) => j !== i))} />
        </div>
      ))}
      {links.length < max && <button type="button" className="btn sm" style={{ height: 28, marginTop: 8 }} onClick={() => onChange([...links, { label: "", href: "" }])}>+ Thêm mục</button>}
    </>
  );
}

function Body() {
  const doc = useSiteDoc<MenuDoc>("menu");
  if (!doc.data) return <Loading />;
  const d = doc.data;
  return (
    <>
      {!doc.saved && <div className="notice info">Đang hiện menu có sẵn trong mã nguồn. Lưu lần đầu để web dùng menu từ trang admin.</div>}
      <div className="dash" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(460px, 1fr))" }}>
        <Box title="Menu đầu trang">
          <p className="help" style={{ marginTop: 0 }}>Hiện ở thanh menu máy tính và menu điện thoại. Nút hotline lấy từ Thông tin website.</p>
          <LinkRows links={d.header} onChange={(header) => doc.update((x) => ({ ...x, header }))} />
        </Box>
        <div className="col">
          {d.footer.map((col, ci) => (
            <Box key={ci} title={`Chân trang – cột ${ci + 1}`} alt={ci % 2 === 0}>
              <div style={{ display: "flex", gap: 6, marginBottom: 8, alignItems: "center" }}>
                <input className="input" style={{ flex: 1, fontWeight: 700 }} aria-label="Tiêu đề cột" value={col.title} onChange={(e) => doc.update((x) => ({ ...x, footer: x.footer.map((c, j) => (j === ci ? { ...c, title: e.target.value } : c)) }))} />
                <RowTools onUp={() => doc.update((x) => ({ ...x, footer: move(x.footer, ci, -1) }))} onDown={() => doc.update((x) => ({ ...x, footer: move(x.footer, ci, 1) }))} upDisabled={ci === 0} downDisabled={ci === d.footer.length - 1} onRemove={() => doc.update((x) => ({ ...x, footer: x.footer.filter((_, j) => j !== ci) }))} />
              </div>
              <LinkRows links={col.links} onChange={(links) => doc.update((x) => ({ ...x, footer: x.footer.map((c, j) => (j === ci ? { ...c, links } : c)) }))} />
            </Box>
          ))}
          {d.footer.length < 6 && <button type="button" className="btn" onClick={() => doc.update((x) => ({ ...x, footer: [...x.footer, { title: "Cột mới", links: [] }] }))}>+ Thêm cột chân trang</button>}
          <p className="help">Danh sách chi nhánh ở chân trang lấy từ mục Chi nhánh, dòng bản quyền lấy từ Thông tin website.</p>
        </div>
      </div>
      <SaveBar dirty={doc.dirty} saving={doc.saving} onSave={() => doc.save()} onReset={doc.reload} />
    </>
  );
}
