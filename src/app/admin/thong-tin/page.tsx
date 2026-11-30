"use client";
// Thông tin website (26/11/2026): liên hệ, mạng xã hội, SEO mặc định, mã đo lường GA4 / Facebook Pixel, báo tin Telegram.
import { useState } from "react";
import AdminShell, { Box } from "@/components/admin/AdminShell";
import { Area, Field, Grid, ImageField, Loading, SaveBar, Text, useSiteDoc } from "@/components/admin/forms";
import type { SiteInfo } from "@/lib/site-types";

type SiteForm = SiteInfo & { telegramBotTokenMasked?: string; telegramBotToken?: string };
const BRANCHES = ["Hồng Lạc", "Tô Hiệu", "Song Hành", "Tỉnh Lộ 10"];

export default function AdminSettingsPage() {
  return (
    <AdminShell active="settings" title="Thông tin website">
      <Body />
    </AdminShell>
  );
}

function Body() {
  const doc = useSiteDoc<SiteForm>("site");
  const [showTok, setShowTok] = useState(false);
  if (!doc.data) return <Loading />;
  const d = doc.data;
  const set = (patch: Partial<SiteForm>) => doc.update((x) => ({ ...x, ...patch }));
  const save = () => doc.save({ ...d, telegramBotTokenMasked: undefined }).then((ok) => { if (ok) setShowTok(false); });

  return (
    <>
      <div className="dash" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(420px, 1fr))" }}>
        <div className="col">
          <div id="thong-tin" />
          <Box title="Thông tin & liên hệ">
            <Grid>
              <Field label="Tên thương hiệu"><Text value={d.brandName} onChange={(v) => set({ brandName: v })} /></Field>
              <Field label="Website"><Text value={d.website} onChange={(v) => set({ website: v })} /></Field>
              <Field label="Hotline (số gọi)" help="Nút hotline ở đầu trang"><Text value={d.hotline} onChange={(v) => set({ hotline: v })} /></Field>
              <Field label="Hotline (cách hiển thị)" help="Phần sau dấu cách cuối hiện ở khung hồng"><Text value={d.hotlineDisplay} onChange={(v) => set({ hotlineDisplay: v })} /></Field>
              <Field label="Điện thoại trang Liên hệ"><Text value={d.contactPhone} onChange={(v) => set({ contactPhone: v })} /></Field>
              <Field label="Cách hiển thị"><Text value={d.contactPhoneDisplay} onChange={(v) => set({ contactPhoneDisplay: v })} /></Field>
              <Field label="Email" wide><Text type="email" value={d.email} onChange={(v) => set({ email: v })} /></Field>
              <Field label="Địa chỉ văn phòng" wide><Text value={d.address} onChange={(v) => set({ address: v })} /></Field>
              <Field label="Dòng bản quyền (chân trang)" wide><Text value={d.copyright} onChange={(v) => set({ copyright: v })} /></Field>
            </Grid>
          </Box>
          <Box title="Mạng xã hội" alt>
            <p className="help" style={{ marginTop: 0 }}>Lưu sẵn để dùng cho các khối liên hệ; để trống mục nào chưa có.</p>
            <Grid>
              <Field label="Facebook"><Text value={d.facebook} onChange={(v) => set({ facebook: v })} placeholder="https://facebook.com/..." /></Field>
              <Field label="Zalo"><Text value={d.zalo} onChange={(v) => set({ zalo: v })} placeholder="https://zalo.me/..." /></Field>
              <Field label="YouTube"><Text value={d.youtube} onChange={(v) => set({ youtube: v })} /></Field>
              <Field label="TikTok"><Text value={d.tiktok} onChange={(v) => set({ tiktok: v })} /></Field>
            </Grid>
          </Box>
        </div>
        <div className="col">
          <div id="seo" />
          <Box title="SEO mặc định">
            <Field label="Tiêu đề mặc định" help={`${d.seoTitle.length}/60 ký tự nên dùng. Trang nào không có tiêu đề riêng sẽ dùng dòng này.`}><Text value={d.seoTitle} onChange={(v) => set({ seoTitle: v })} /></Field>
            <Field label="Mô tả mặc định" help={`${d.seoDescription.length} ký tự (nên 120–160)`}><Area value={d.seoDescription} onChange={(v) => set({ seoDescription: v })} rows={3} /></Field>
            <ImageField label="Ảnh chia sẻ mặc định (Facebook, Zalo)" value={d.ogImage} onChange={(v) => set({ ogImage: v })} />
          </Box>
          <div id="do-luong" />
          <Box title="Đo lường" alt>
            <Field label="Google Analytics 4 (Measurement ID)" help="Dạng G-XXXXXXXXXX. Trống = không gắn"><Text value={d.ga4} onChange={(v) => set({ ga4: v.trim() })} placeholder="G-XXXXXXXXXX" /></Field>
            <Field label="Facebook Pixel ID" help="Chỉ gồm số. Trống = không gắn"><Text value={d.fbPixel} onChange={(v) => set({ fbPixel: v.trim() })} placeholder="1234567890" /></Field>
          </Box>
          <div id="telegram" />
          <Box title="Báo tin Telegram">
            <p className="help" style={{ marginTop: 0 }}>Có khách gửi form là bot nhắn ngay vào nhóm. Data nhượng quyền và Data đặt chỗ gửi vào 2 nhóm riêng.</p>
            <Field label="Bot token" help={d.telegramBotTokenMasked ? `Đang lưu: ${d.telegramBotTokenMasked}. Chỉ nhập khi muốn thay token mới.` : "Tạo bot qua @BotFather rồi dán token vào đây."}>
              {showTok || !d.telegramBotTokenMasked ? (
                <Text type="password" value={d.telegramBotToken} onChange={(v) => set({ telegramBotToken: v })} placeholder="123456789:AA..." />
              ) : (
                <span style={{ display: "flex", gap: 6 }}>
                  <button type="button" className="btn sm" style={{ height: 28 }} onClick={() => setShowTok(true)}>Thay token</button>
                  <button type="button" className="btn sm" style={{ height: 28, color: "#c0262d" }} onClick={() => { set({ telegramBotToken: "__xoa__", telegramBotTokenMasked: "" }); }}>Xoá token</button>
                </span>
              )}
            </Field>
            <Grid>
              <Field label="Chat ID nhóm Nhượng quyền"><Text value={d.telegramChatFranchise} onChange={(v) => set({ telegramChatFranchise: v.trim() })} placeholder="-100..." /></Field>
              <Field label="Chat ID nhóm Đặt chỗ (chung)"><Text value={d.telegramChatBooking} onChange={(v) => set({ telegramChatBooking: v.trim() })} placeholder="-100..." /></Field>
              {BRANCHES.map((b) => (
                <Field key={b} label={`Nhóm đặt chỗ ${b}`} help="Trống = gửi nhóm chung"><Text value={d.telegramChatBranches?.[b]} onChange={(v) => set({ telegramChatBranches: { ...d.telegramChatBranches, [b]: v.trim() } })} /></Field>
              ))}
            </Grid>
          </Box>
        </div>
      </div>
      <SaveBar dirty={doc.dirty} saving={doc.saving} onSave={save} onReset={doc.reload} />
    </>
  );
}
