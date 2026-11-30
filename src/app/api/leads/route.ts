// Nhận form khách gửi từ web và lưu vào ĐÚNG 1 trong 2 kho riêng:
//   kind = "franchise" → bảng franchise_leads (data nhượng quyền)
//   kind = "booking"   → bảng game_bookings   (data đặt chỗ chơi game)
import { NextRequest, NextResponse } from 'next/server';
import { insertLead, storageMode } from '@/lib/lead-store';
import {
  isKind, clean, normalizePhone, normalizeEmail, cleanDate,
  clientIp, rateLimited, notifyTelegram,
} from '@/lib/leads-server';
import { sameOrigin } from '@/lib/admin-auth';

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) {
    return NextResponse.json({ error: 'Yêu cầu không hợp lệ' }, { status: 403 });
  }
  if (rateLimited(clientIp(req))) {
    return NextResponse.json({ error: 'Bạn gửi quá nhiều lần, vui lòng thử lại sau ít phút.' }, { status: 429 });
  }

  const contentType = req.headers.get('content-type') ?? '';
  if (!contentType.toLowerCase().startsWith('application/json')) {
    return NextResponse.json({ error: 'Định dạng dữ liệu không hợp lệ' }, { status: 415 });
  }

  let body: Record<string, unknown>;
  try {
    const raw = await req.text();
    if (Buffer.byteLength(raw, 'utf8') > 32_000) {
      return NextResponse.json({ error: 'Dữ liệu quá lớn' }, { status: 413 });
    }
    body = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'Dữ liệu không hợp lệ' }, { status: 400 });
  }

  // Bẫy bot: trường ẩn "website" phải để trống. Bot điền vào thì giả vờ thành công.
  if (clean(body.website)) return NextResponse.json({ ok: true });

  const kind = body.kind;
  if (!isKind(kind)) return NextResponse.json({ error: 'Thiếu loại form' }, { status: 400 });

  const name = clean(body.name, 120);
  const rawPhone = clean(body.phone, 30);
  const phone = normalizePhone(rawPhone ?? '');
  const email = normalizeEmail(body.email);
  const form = clean(body.form, 80) || 'Không rõ';

  if (!name) return NextResponse.json({ error: 'Vui lòng nhập họ tên' }, { status: 400 });
  if (rawPhone && !phone) return NextResponse.json({ error: 'Số điện thoại không hợp lệ' }, { status: 400 });

  const meta = {
    page: clean(body.page, 300),
    utm_source: clean(body.utm_source, 100),
    utm_medium: clean(body.utm_medium, 100),
    utm_campaign: clean(body.utm_campaign, 150),
    landing_page: clean(body.landing_page, 300),
  };
  const history = [{ at: new Date().toISOString(), by: 'Khách', action: `Gửi form: ${form}` }];

  let row: Record<string, unknown>;
  if (kind === 'franchise') {
    if (!phone && !email) {
      return NextResponse.json({ error: 'Vui lòng để lại số điện thoại hoặc email' }, { status: 400 });
    }
    row = {
      name, phone, email, form, ...meta,
      model: clean(body.model, 120),
      area: clean(body.area, 200),
      budget: clean(body.budget, 120),
      company: clean(body.company, 200),
      message: clean(body.message, 3000),
      history,
    };
  } else {
    if (!phone) return NextResponse.json({ error: 'Vui lòng nhập số điện thoại' }, { status: 400 });
    // Tên chi nhánh lấy từ trang chi nhánh (Hồng Lạc, Tô Hiệu, Song Hành, Tỉnh Lộ 10)
    const branch = clean(body.branch, 60);
    const machines = Number(body.machines);
    row = {
      name, phone, email, form, ...meta,
      branch,
      zone: clean(body.zone, 60),
      machines: Number.isFinite(machines) && machines > 0 ? Math.min(Math.round(machines), 50) : null,
      visit_date: cleanDate(body.visit_date),
      visit_time: clean(body.visit_time, 10),
      message: clean(body.message, 3000),
      history,
    };
  }

  // Lưu vào Supabase nếu đã cấu hình, chưa thì lưu file data/ trên máy chủ
  try {
    await insertLead(kind, row);
  } catch (e) {
    console.error(`[leads] Lỗi lưu (${storageMode()}):`, (e as Error).message);
    return NextResponse.json(
      { error: 'Chưa gửi được, vui lòng thử lại hoặc gọi hotline Hi Friends.' },
      { status: 500 },
    );
  }

  // Báo tin (không chặn phản hồi nếu Telegram chậm/lỗi)
  const contact = [phone, email].filter(Boolean).join(' · ');
  if (kind === 'franchise') {
    await notifyTelegram('franchise', `🤝 LEAD NHƯỢNG QUYỀN MỚI\n${name} – ${contact}\nForm: ${form}${row.area ? `\nKhu vực: ${row.area}` : ''}${row.budget ? `\nNgân sách: ${row.budget}` : ''}${meta.utm_source ? `\nNguồn: ${meta.utm_source}` : ''}`);
  } else {
    await notifyTelegram('booking', `🎮 ĐẶT CHỖ MỚI${row.branch ? ` – ${row.branch}` : ''}\n${name} – ${contact}${row.zone ? `\nKhu: ${row.zone}` : ''}${row.machines ? ` · ${row.machines} máy` : ''}${row.visit_date ? `\nNgày: ${row.visit_date} ${row.visit_time ?? ''}` : ''}\nForm: ${form}`, row.branch as string | null);
  }

  return NextResponse.json({ ok: true });
}
