// Hàm dùng chung phía server cho 2 kho data khách (chỉ import trong route handler).
// Kho 1: franchise_leads (nhượng quyền) – Kho 2: game_bookings (đặt chỗ chơi game). Không gộp.
import crypto from 'crypto';
import type { NextRequest } from 'next/server';
import { readDoc } from '@/lib/site-store';
import type { SiteDoc } from '@/lib/site-types';

export type LeadKind = 'franchise' | 'booking';

export const TABLE: Record<LeadKind, string> = {
  franchise: 'franchise_leads',
  booking: 'game_bookings',
};

export const STATUSES: Record<LeadKind, string[]> = {
  franchise: ['Mới', 'Đã liên hệ', 'Hẹn gặp', 'Đã ký', 'Không phù hợp', 'Không liên lạc được'],
  booking: ['Mới', 'Đã xác nhận', 'Đã đến', 'Không đến', 'Huỷ'],
};

export function isKind(v: unknown): v is LeadKind {
  return v === 'franchise' || v === 'booking';
}

export function supabaseConfigured(): boolean {
  return !!process.env.SUPABASE_URL && !!process.env.SUPABASE_SERVICE_KEY;
}

/* ─── Làm sạch dữ liệu nhập ─── */

/** Cắt khoảng trắng, bỏ ký tự điều khiển, giới hạn độ dài. Trả null nếu rỗng. */
export function clean(v: unknown, max = 500): string | null {
  if (typeof v !== 'string' && typeof v !== 'number') return null;
  const s = String(v).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
  return s.length ? s : null;
}

/** Chuẩn hoá SĐT Việt Nam về 10 số 0xxxxxxxxx. Trả null nếu không hợp lệ. */
export function normalizePhone(v: unknown): string | null {
  if (typeof v !== 'string') return null;
  let d = v.replace(/[^\d+]/g, '');
  if (d.startsWith('+84')) d = '0' + d.slice(3);
  else if (d.startsWith('84') && d.length === 11) d = '0' + d.slice(2);
  return /^0\d{9}$/.test(d) ? d : null;
}

export function normalizeEmail(v: unknown): string | null {
  const s = clean(v, 200);
  if (!s) return null;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s) ? s.toLowerCase() : null;
}

/** Ngày dạng YYYY-MM-DD, trả null nếu sai. */
export function cleanDate(v: unknown): string | null {
  const s = clean(v, 10);
  return s && /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null;
}

/* ─── Giới hạn tần suất gửi form (theo IP, trong bộ nhớ) ─── */

const hits = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000; // 10 phút
const MAX_HITS = 5;

export function clientIp(req: NextRequest): string {
  return (
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip') ||
    'local'
  );
}

export function rateLimited(ip: string): boolean {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) {
    for (const [k, v] of hits) if (!v.some((t) => now - t < WINDOW_MS)) hits.delete(k);
  }
  return list.length > MAX_HITS;
}

/* ─── Xác thực admin (dùng token cookie hiện có) ─── */

export function isAdminRequest(req: NextRequest): boolean {
  const token = req.cookies.get('admin_token')?.value;
  const secret = process.env.TOKEN_SECRET;
  if (!token || !secret) return false;
  try {
    const [b64, sig] = token.split('.');
    if (!b64 || !sig) return false;
    const expected = crypto.createHmac('sha256', secret).update(b64).digest('hex');
    const a = Buffer.from(sig, 'hex');
    const b = Buffer.from(expected, 'hex');
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
    const payload = JSON.parse(Buffer.from(b64, 'base64').toString());
    return Date.now() < payload.exp;
  } catch {
    return false;
  }
}

/* ─── Báo tin Telegram (không bắt buộc: thiếu cấu hình thì bỏ qua) ─── */

function branchEnvKey(branch: string): string {
  return branch
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/gi, 'd')
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
}

export async function notifyTelegram(kind: LeadKind, text: string, branch?: string | null): Promise<void> {
  // Ưu tiên cấu hình ở trang admin > Thông tin website > Báo tin Telegram (26/11/2026), thiếu thì dùng biến môi trường
  const site = ((await readDoc<SiteDoc>('site')) ?? {}) as Partial<SiteDoc>;
  const token = site.telegramBotToken || process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return;
  let chat: string | undefined;
  if (kind === 'franchise') chat = site.telegramChatFranchise || process.env.TELEGRAM_CHAT_FRANCHISE;
  else {
    if (branch) chat = site.telegramChatBranches?.[branch] || process.env[`TELEGRAM_CHAT_BOOKING_${branchEnvKey(branch)}`];
    chat = chat || site.telegramChatBooking || process.env.TELEGRAM_CHAT_BOOKING;
  }
  if (!chat) return;
  try {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chat, text, disable_web_page_preview: true }),
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    // Không để lỗi Telegram làm hỏng việc lưu data
  }
}
