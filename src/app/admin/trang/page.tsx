"use client";
// Trang (26/11/2026): nội dung chính + SEO của 5 trang cố định. Bố cục trang giữ nguyên, chỉ sửa chữ / ảnh chia sẻ.
import { useState } from "react";
import AdminShell, { Box } from "@/components/admin/AdminShell";
import { Area, Field, Grid, ImageField, Loading, RowTools, SaveBar, Text, move, useSiteDoc } from "@/components/admin/forms";
import { PAGE_LABEL, type PageKey, type PagesDoc, type PageSeo } from "@/lib/site-types";
import { DIFFERENCES, STORY_BLOCKS } from "@/data/page-defaults";

const KEYS = Object.keys(PAGE_LABEL) as PageKey[];
const URL: Record<PageKey, string> = { "gioi-thieu": "/gioi-thieu", "diem-khac-biet": "/diem-khac-biet", "du-an": "/du-an", "doi-tac": "/doi-tac", "lien-he": "/lien-he" };

// Nội dung đang có trong mã nguồn (hiện sẵn để sửa)
const DEFAULT_STORY = STORY_BLOCKS;
const DEFAULT_DKB = DIFFERENCES;

export default function AdminPagesPage() {
  return (
    <AdminShell active="pages" title="Trang" subtitle="Sửa chữ chính và SEO của các trang cố định. Bố cục, hình minh hoạ giữ nguyên theo thiết kế.">
      <Body />
    </AdminShell>
  );
}

function SeoBox({ v, onChange }: { v: PageSeo | undefined; onChange: (p: PageSeo) => void }) {
  const s = v ?? {};
  return (
    <Box title="SEO của trang" alt>
      <Field label="Tiêu đề SEO" help={`${(s.seoTitle ?? "").length}/60 ký tự. Trống = dùng tiêu đề mặc định của web.`}><Text value={s.seoTitle} onChange={(x) => onChange({ ...s, seoTitle: x })} /></Field>
      <Field label="Mô tả SEO" help={`${(s.seoDescription ?? "").length} ký tự (nên 120–160)`}><Area value={s.seoDescription} onChange={(x) => onChange({ ...s, seoDescription: x })} rows={3} /></Field>
      <ImageField label="Ảnh chia sẻ (Facebook, Zalo)" value={s.ogImage} onChange={(x) => onChange({ ...s, ogImage: x })} />
    </Box>
  );
}

function Body() {
  const doc = useSiteDoc<PagesDoc>("pages");
  const [key, setKey] = useState<PageKey>("gioi-thieu");
  if (!doc.data) return <Loading />;
  const d = doc.data;
  const setPage = <K extends PageKey>(k: K, patch: NonNullable<PagesDoc[K]>) => doc.update((x) => ({ ...x, [k]: { ...(x[k] ?? {}), ...patch } }));

  return (
    <>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 14 }} role="tablist" aria-label="Chọn trang">
        {KEYS.map((k) => <button key={k} type="button" role="tab" aria-selected={k === key} className={k === key ? "btn primary" : "btn"} onClick={() => setKey(k)}>{PAGE_LABEL[k]}</button>)}
        <a className="btn" style={{ marginLeft: "auto" }} href={URL[key]} target="_blank" rel="noopener">Xem trang ↗</a>
      </div>
      <div className="dash" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(420px, 1fr))" }}>
        <div className="col">
          {key === "gioi-thieu" && (() => {
            const story = d["gioi-thieu"]?.story?.length ? d["gioi-thieu"].story : null;
            const list = story ?? DEFAULT_STORY;
            const setStory = (s: NonNullable<NonNullable<PagesDoc["gioi-thieu"]>["story"]>) => setPage("gioi-thieu", { story: s });
            return (
              <Box title="Câu chuyện Hi Friends (các đoạn đầu trang)">
                {!story && <p className="help" style={{ marginTop: 0 }}>Đang hiện nội dung gốc của trang. Sửa trực tiếp bên dưới rồi bấm Lưu.</p>}
                {list.map((b, i) => (
                  <div key={i} style={{ borderBottom: "1px solid #eeeff1", padding: "8px 0" }}>
                    <div style={{ display: "flex", justifyContent: "space-between" }}><strong>Đoạn {i + 1}</strong><RowTools onUp={() => setStory(move(list, i, -1))} onDown={() => setStory(move(list, i, 1))} upDisabled={i === 0} downDisabled={i === list.length - 1} onRemove={() => setStory(list.filter((_, j) => j !== i))} /></div>
                    <Grid>
                      <Field label="Tiêu đề"><Text value={b.title} onChange={(v) => setStory(list.map((x, j) => (j === i ? { ...x, title: v } : x)))} /></Field>
                      <Field label="Dòng nhỏ phía trên"><Text value={b.kicker} onChange={(v) => setStory(list.map((x, j) => (j === i ? { ...x, kicker: v } : x)))} /></Field>
                    </Grid>
                    <label style={{ display: "flex", gap: 6, alignItems: "center", margin: "4px 0 8px" }}><input type="checkbox" checked={!!b.hideTitle} onChange={(e) => setStory(list.map((x, j) => (j === i ? { ...x, hideTitle: e.target.checked } : x)))} /> Ẩn tiêu đề</label>
                    <Field label="Nội dung"><Area value={b.text} onChange={(v) => setStory(list.map((x, j) => (j === i ? { ...x, text: v } : x)))} rows={4} /></Field>
                  </div>
                ))}
                <button type="button" className="btn" style={{ marginTop: 8 }} onClick={() => setStory([...list, { title: "", text: "" }])}>+ Thêm đoạn</button>
                {story && <button type="button" className="btn" style={{ marginTop: 8, marginLeft: 6 }} onClick={() => setStory([])}>Dùng lại nội dung gốc</button>}
              </Box>
            );
          })()}

          {(key === "diem-khac-biet" || key === "du-an" || key === "lien-he") && (
            <Box title="Đầu trang">
              <Field label="Tiêu đề lớn" help="Trống = giữ chữ gốc"><Text value={(d[key] as { heroTitle?: string } | undefined)?.heroTitle} onChange={(v) => setPage(key, { heroTitle: v })} placeholder={key === "du-an" ? "DỰ ÁN TIÊU BIỂU" : key === "lien-he" ? "LIÊN HỆ" : "ĐIỂM KHÁC BIỆT"} /></Field>
              <Field label="Câu mô tả"><Area value={(d[key] as { heroText?: string } | undefined)?.heroText} onChange={(v) => setPage(key, { heroText: v })} rows={2} /></Field>
            </Box>
          )}

          {key === "diem-khac-biet" && (
            <Box title="6 điểm khác biệt" alt>
              <p className="help" style={{ marginTop: 0 }}>Biểu tượng giữ nguyên. Ô để trống = dùng lại chữ gốc.</p>
              {DEFAULT_DKB.map((def, i) => {
                const items = d["diem-khac-biet"]?.items ?? [];
                const it = items[i] ?? { title: def.title, desc: def.desc };
                const setItem = (patch: Partial<{ title: string; desc: string }>) => {
                  const next = DEFAULT_DKB.map((x, j) => items[j] ?? { title: x.title, desc: x.desc });
                  next[i] = { ...it, ...patch };
                  setPage("diem-khac-biet", { items: next });
                };
                return (
                  <div key={i} style={{ borderBottom: "1px solid #eeeff1", padding: "8px 0" }}>
                    <Field label={`Thẻ ${i + 1}: tiêu đề`}><Text value={it.title} onChange={(v) => setItem({ title: v })} placeholder={def.title} /></Field>
                    <Field label="Mô tả"><Area value={it.desc} onChange={(v) => setItem({ desc: v })} rows={2} placeholder={def.desc} /></Field>
                  </div>
                );
              })}
            </Box>
          )}

          {key === "lien-he" && (
            <Box title="Đoạn giới thiệu cạnh form" alt>
              <Field label="Tiêu đề"><Text value={d["lien-he"]?.introTitle} onChange={(v) => setPage("lien-he", { introTitle: v })} placeholder="Hi Friends Nhượng Quyền" /></Field>
              <Field label="Nội dung"><Area value={d["lien-he"]?.introText} onChange={(v) => setPage("lien-he", { introText: v })} rows={3} /></Field>
              <p className="help">Địa chỉ, điện thoại, email, website của trang này sửa ở mục Thông tin website.</p>
            </Box>
          )}

          {key === "doi-tac" && (
            <div className="notice info">Trang Đối tác / Nhượng quyền có bố cục và hiệu ứng riêng nên chỉ sửa SEO ở đây. Các form đăng ký trên trang đã nối vào Data nhượng quyền.</div>
          )}
          {key === "du-an" && <div className="notice info">Danh sách dự án lấy tự động từ mục Chi nhánh.</div>}
        </div>
        <div className="col">
          <SeoBox v={d[key]} onChange={(p) => setPage(key, p)} />
        </div>
      </div>
      <SaveBar dirty={doc.dirty} saving={doc.saving} onSave={() => doc.save()} onReset={doc.reload} />
    </>
  );
}
