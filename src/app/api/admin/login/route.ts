import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { checkPassword, sameOrigin, setSessionCookie, signSession } from '@/lib/admin-auth';
import { listStaff, saveStaff } from '@/lib/staff';
import { appendLog } from '@/lib/site-store';

// Đăng nhập trang quản trị (26/11/2026):
//   - Email + mật khẩu: tài khoản nhân viên (mục Nhân viên trong admin)
//   - Chỉ mật khẩu: mật khẩu chủ sở hữu ADMIN_PASSWORD (luôn dùng được, dự phòng khi quên tài khoản)

/* ─── Giới hạn số lần thử: 5 lần / phút theo IP + email ─── */
const RATE_LIMIT_WINDOW = 60_000;
const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_KEYS = 5000;
const rateMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(key: string): { allowed: boolean; retryAfter?: number } {
  const now = Date.now();
  if (!rateMap.has(key) && rateMap.size >= RATE_LIMIT_KEYS) {
    for (const [k, v] of rateMap) if (now > v.resetAt) rateMap.delete(k);
    if (rateMap.size >= RATE_LIMIT_KEYS) {
      const oldest = rateMap.keys().next().value;
      if (oldest) rateMap.delete(oldest);
    }
  }
  const entry = rateMap.get(key);
  if (!entry || now > entry.resetAt) {
    rateMap.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW });
    return { allowed: true };
  }
  entry.count++;
  if (entry.count > RATE_LIMIT_MAX) return { allowed: false, retryAfter: Math.ceil((entry.resetAt - now) / 1000) };
  return { allowed: true };
}

function safeEqual(a: string, b: string) {
  const ha = crypto.createHash('sha256').update(a).digest();
  const hb = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(ha, hb);
}

export async function POST(req: NextRequest) {
  try {
    if (!sameOrigin(req)) return NextResponse.json({ error: 'Yêu cầu không hợp lệ.' }, { status: 403 });
    if (Number(req.headers.get('content-length') ?? 0) > 16_000) {
      return NextResponse.json({ error: 'Dữ liệu quá lớn.' }, { status: 413 });
    }
    if (!process.env.ADMIN_PASSWORD || !process.env.TOKEN_SECRET || process.env.ADMIN_PASSWORD.length < 12) {
      return NextResponse.json({ error: 'Máy chủ chưa sẵn sàng.' }, { status: 500 });
    }
    const ip = req.headers.get('x-real-ip')?.trim()
      ?? req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
      ?? 'local';
    const raw = await req.text();
    if (Buffer.byteLength(raw, 'utf8') > 16_000) {
      return NextResponse.json({ error: 'Dữ liệu quá lớn.' }, { status: 413 });
    }
    let body: Record<string, unknown>;
    try {
      body = JSON.parse(raw || '{}') as Record<string, unknown>;
    } catch {
      return NextResponse.json({ error: 'Dữ liệu không hợp lệ' }, { status: 400 });
    }
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase().slice(0, 254) : '';
    const password = typeof body.password === 'string' ? body.password : '';
    if (password.length > 256) return NextResponse.json({ error: 'Sai email hoặc mật khẩu' }, { status: 401 });

    const { allowed, retryAfter } = checkRateLimit(`${ip.slice(0, 100)}|${email}`);
    if (!allowed) {
      return NextResponse.json(
        { error: `Quá nhiều lần thử. Vui lòng thử lại sau ${retryAfter} giây.` },
        { status: 429, headers: { 'Retry-After': String(retryAfter) } },
      );
    }
    if (!password) return NextResponse.json({ error: 'Vui lòng nhập mật khẩu' }, { status: 400 });

    let token: string;
    let who: string;
    let role: string;
    if (email) {
      const staff = await listStaff();
      const acc = staff.find((s) => s.email.toLowerCase() === email);
      if (!acc || !checkPassword(password, acc.passHash)) {
        return NextResponse.json({ error: 'Sai email hoặc mật khẩu' }, { status: 401 });
      }
      if (!acc.active) return NextResponse.json({ error: 'Tài khoản đang bị khoá. Liên hệ quản trị.' }, { status: 403 });
      token = signSession({ role: acc.role, uid: acc.id, name: acc.name, branch: acc.branch });
      acc.lastLoginAt = new Date().toISOString();
      await saveStaff(staff).catch(() => {});
      who = acc.name;
      role = acc.role;
    } else {
      if (!safeEqual(password, process.env.ADMIN_PASSWORD)) {
        return NextResponse.json({ error: 'Sai mật khẩu' }, { status: 401 });
      }
      token = signSession({ role: 'owner', uid: 'owner', name: 'Chủ sở hữu' });
      who = 'Chủ sở hữu';
      role = 'owner';
    }

    await appendLog({ user: who, role, action: 'Đăng nhập' });
    const res = NextResponse.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } });
    setSessionCookie(res, token);
    return res;
  } catch {
    return NextResponse.json({ error: 'Lỗi server' }, { status: 500 });
  }
}
