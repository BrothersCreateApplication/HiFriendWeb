"use client";
// Trang chủ (26/11/2026): ảnh banner đầu trang (kéo/vuốt), bật/tắt và đổi thứ tự các khối.
import AdminShell, { Box } from "@/components/admin/AdminShell";
import { Field, ImageField, Loading, RowTools, SaveBar, Text, move, useSiteDoc } from "@/components/admin/forms";
import { HOME_SECTION_LABEL, type HomeDoc } from "@/lib/site-types";

export default function AdminHomePage() {
  return (
    <AdminShell active="home" title="Trang chủ" subtitle="Banner đầu trang và các khối của trang chủ. Lưu xong trang chủ cập nhật trong vài giây.">
      <Body />
    </AdminShell>
  );
}

function Body() {
  const doc = useSiteDoc<HomeDoc>("home");
  if (!doc.data) return <Loading />;
  const d = doc.data;
  const setSlides = (slides: HomeDoc["slides"]) => doc.update((x) => ({ ...x, slides }));
  const setSections = (sections: HomeDoc["sections"]) => doc.update((x) => ({ ...x, sections }));

  return (
    <>
      <div className="dash" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(420px, 1fr))" }}>
        <Box title={`Banner đầu trang (${d.slides.length} ảnh)`}>
          <p className="help" style={{ marginTop: 0 }}>Ảnh tự chuyển mỗi 6 giây, khách kéo/vuốt được. Ảnh ngang tỉ lệ khoảng 2.5:1 hiển thị đẹp nhất.</p>
          {d.slides.map((sl, i) => (
            <div key={i} style={{ borderBottom: "1px solid #eeeff1", padding: "8px 0" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <strong>Ảnh {i + 1}</strong>
                <RowTools onUp={() => setSlides(move(d.slides, i, -1))} onDown={() => setSlides(move(d.slides, i, 1))} upDisabled={i === 0} downDisabled={i === d.slides.length - 1} onRemove={d.slides.length > 1 ? () => setSlides(d.slides.filter((_, j) => j !== i)) : undefined} />
              </div>
              <ImageField label="Ảnh" value={sl.src} onChange={(v) => setSlides(d.slides.map((x, j) => (j === i ? { ...x, src: v } : x)))} />
              <Field label="Mô tả ảnh (alt)"><Text value={sl.alt} onChange={(v) => setSlides(d.slides.map((x, j) => (j === i ? { ...x, alt: v } : x)))} /></Field>
              <Field label="Link khi bấm vào ảnh" help="Trống = không có link"><Text value={sl.href} onChange={(v) => setSlides(d.slides.map((x, j) => (j === i ? { ...x, href: v } : x)))} placeholder="/he-thong-2f/song-hanh" /></Field>
            </div>
          ))}
          {d.slides.length < 10 && <button type="button" className="btn" style={{ marginTop: 8 }} onClick={() => setSlides([...d.slides, { src: "", alt: "" }])}>+ Thêm ảnh banner</button>}
        </Box>
        <Box title="Các khối trên trang chủ" alt>
          <p className="help" style={{ marginTop: 0 }}>Bỏ chọn để ẩn khối, dùng ↑ ↓ để đổi thứ tự. Banner luôn nằm trên cùng.</p>
          <ul className="plain">
            {d.sections.map((s, i) => (
              <li key={s.key} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: "1px solid #eeeff1" }}>
                <span style={{ width: 22, color: "#6b6e76", fontWeight: 700 }}>{i + 1}</span>
                <label style={{ display: "flex", alignItems: "center", gap: 8, flex: 1, fontWeight: 600, opacity: s.visible ? 1 : 0.55 }}>
                  <input type="checkbox" checked={s.visible} onChange={(e) => setSections(d.sections.map((x, j) => (j === i ? { ...x, visible: e.target.checked } : x)))} />
                  {HOME_SECTION_LABEL[s.key]}
                  {!s.visible && <span className="help">(đang ẩn)</span>}
                </label>
                <RowTools onUp={() => setSections(move(d.sections, i, -1))} onDown={() => setSections(move(d.sections, i, 1))} upDisabled={i === 0} downDisabled={i === d.sections.length - 1} />
              </li>
            ))}
          </ul>
          <p className="help">Nội dung khối “Hệ thống chi nhánh” lấy từ mục Chi nhánh.</p>
        </Box>
      </div>
      <SaveBar dirty={doc.dirty} saving={doc.saving} onSave={() => doc.save()} onReset={doc.reload} note={<a href="/" target="_blank" rel="noopener">Xem trang chủ ↗</a>} />
    </>
  );
}
