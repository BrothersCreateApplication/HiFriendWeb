// API cho trang admin đọc / cập nhật / xuất / sao lưu 2 kho data khách RIÊNG:
//   ?kind=franchise → data nhượng quyền   |   ?kind=booking → data đặt chỗ chơi game
// Mỗi lần gọi chỉ đụng tới 1 kho, không bao giờ trả về dữ liệu gộp 2 kho.
// Lưu trên Supabase nếu đã cấu hình, chưa thì lưu file trong thư mục data/ (xem src/lib/lead-store.ts).
import { NextRequest, NextResponse } from 'next/server';
import { STATUSES, TABLE, isKind, clean, cleanDate } from '@/lib/leads-server';
import { canAccess, requireAdmin } from '@/lib/admin-auth';
import { appendLog } from '@/lib/site-store';
import { listLeads, getLead, updateLead, storageMode } from '@/lib/lead-store';

export const dynamic = 'force-dynamic';

const CSV_COLUMNS: Record<'franchise' | 'booking', [string, string][]> = {
  franchise: [
    ['id', 'Mã'], ['created_at', 'Thời gian gửi'], ['name', 'Họ tên'], ['phone', 'SĐT'], ['email', 'Email'],
    ['form', 'Form'], ['model', 'Mô hình'], ['area', 'Khu vực đầu tư'], ['budget', 'Ngân sách'], ['company', 'Công ty'],
    ['message', 'Lời nhắn'], ['status', 'Trạng thái'], ['owner', 'Người phụ trách'], ['callback_date', 'Hẹn gọi lại'],
    ['note', 'Ghi chú'], ['utm_source', 'utm_source'], ['utm_medium', 'utm_medium'], ['utm_campaign', 'utm_campaign'],
    ['landing_page', 'Trang vào đầu tiên'], ['page', 'Trang gửi form'],
  ],
  booking: [
    ['id', 'Mã'], ['created_at', 'Thời gian gửi'], ['name', 'Họ tên'], ['phone', 'SĐT'], ['email', 'Email'],
    ['branch', 'Chi nhánh'], ['zone', 'Khu máy'], ['machines', 'Số máy'], ['visit_date', 'Ngày đến'], ['visit_time', 'Giờ đến'],
    ['message', 'Ghi chú của khách'], ['status', 'Trạng thái'], ['note', 'Ghi chú nội bộ'], ['form', 'Form'],
    ['utm_source', 'utm_source'], ['utm_campaign', 'utm_campaign'], ['page', 'Trang gửi form'],
  ],
};

function csvCell(v: unknown, isPhone = false): string {
  if (v === null || v === undefined) return '';
  let s = typeof v === 'object' ? JSON.stringify(v) : String(v);
  // Chặn chèn công thức Excel
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  // Giữ số 0 đầu SĐT khi mở bằng Excel
  if (isPhone && s) return `"=""${s}"""`;
  return `"${s.replace(/"/g, '""')}"`;
}

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const kind = sp.get('kind');
  if (!isKind(kind)) return NextResponse.json({ error: 'Thiếu kind' }, { status: 400 });
  // Quyền: Data nhượng quyền (chủ/quản trị/sale), Data đặt chỗ (chủ/quản trị/quản lý chi nhánh – chỉ chi nhánh mình)
  const auth = await requireAdmin(req, kind);
  if (auth.res) return auth.res;
  const scopeBranch = auth.session.role === 'branch' ? auth.session.branch ?? '__none__' : null;

  const status = clean(sp.get('status'), 40);
  let rows;
  try {
    rows = await listLeads(kind, {
      status: status && STATUSES[kind].includes(status) ? status : null,
      branch: kind === 'booking' ? scopeBranch ?? clean(sp.get('branch'), 60) : null,
      day: kind === 'booking' ? cleanDate(sp.get('day')) : null,
      from: cleanDate(sp.get('from')),
      to: cleanDate(sp.get('to')),
    });
  } catch (e) {
    console.error('[admin-leads]', e);
    return NextResponse.json({ error: 'Không tải được dữ liệu khách.' }, { status: 500 });
  }

  // Chỉ đếm (cho số trên menu và Bảng tin)
  if (sp.get('count')) {
    return NextResponse.json({ open: rows.filter((r) => r.status === 'Mới').length, total: rows.length }, { headers: { 'Cache-Control': 'no-store' } });
  }

  const stamp = new Date().toISOString().slice(0, 10);
  const base = kind === 'franchise' ? 'data-nhuong-quyen' : 'data-dat-cho';

  // Xuất file chỉ dành cho Chủ sở hữu / Quản trị (Sale và Quản lý chi nhánh không tải toàn bộ data về máy)
  const fmt = sp.get('format');
  if ((fmt === 'json' || fmt === 'csv') && !['owner', 'admin'].includes(auth.session.role)) {
    return NextResponse.json({ error: 'Chỉ Chủ sở hữu hoặc Quản trị được xuất file.' }, { status: 403 });
  }
  if (fmt === 'json' || fmt === 'csv') {
    await appendLog({ user: auth.session.name, role: auth.session.role, action: `Xuất ${fmt.toUpperCase()} ${kind === 'franchise' ? 'Data nhượng quyền' : 'Data đặt chỗ'}`, target: `${rows.length} dòng` });
  }

  // Bản sao lưu đầy đủ (JSON) – dùng để cất giữ hoặc chuyển sang máy chủ khác
  if (sp.get('format') === 'json') {
    return new NextResponse(JSON.stringify({ kind, table: TABLE[kind], exported_at: new Date().toISOString(), storage: storageMode(), rows }, null, 1), {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Disposition': `attachment; filename="saoluu-${base}-${stamp}.json"`,
        'Cache-Control': 'no-store',
      },
    });
  }

  if (sp.get('format') === 'csv') {
    const cols = CSV_COLUMNS[kind];
    const lines = [cols.map(([, label]) => csvCell(label)).join(',')];
    for (const r of rows) {
      lines.push(cols.map(([key]) => csvCell((r as Record<string, unknown>)[key], key === 'phone')).join(','));
    }
    return new NextResponse('﻿' + lines.join('\r\n'), {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${base}-${stamp}.csv"`,
        'Cache-Control': 'no-store',
      },
    });
  }

  return NextResponse.json({ rows, statuses: STATUSES[kind], storage: storageMode() }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (auth.res) return auth.res;

  let body: Record<string, unknown>;
  try {
    const contentLength = Number(req.headers.get('content-length') ?? 0);
    if (contentLength > 16_000) return NextResponse.json({ error: 'Dữ liệu quá lớn' }, { status: 413 });
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Dữ liệu không hợp lệ' }, { status: 400 });
  }
  const kind = body.kind;
  const id = Number(body.id);
  if (!isKind(kind) || !Number.isInteger(id)) return NextResponse.json({ error: 'Thiếu kind hoặc id' }, { status: 400 });
  if (!canAccess(auth.session.role, kind)) return NextResponse.json({ error: 'Tài khoản của bạn không có quyền với mục này.' }, { status: 403 });

  const current = await getLead(kind, id);
  if (!current) return NextResponse.json({ error: 'Không tìm thấy bản ghi' }, { status: 404 });
  if (auth.session.role === 'branch' && current.branch !== auth.session.branch) {
    return NextResponse.json({ error: 'Đặt chỗ này thuộc chi nhánh khác.' }, { status: 403 });
  }

  const update: Record<string, unknown> = {};
  const changes: string[] = [];

  if (body.status !== undefined) {
    const s = clean(body.status, 40);
    if (!s || !STATUSES[kind].includes(s)) return NextResponse.json({ error: 'Trạng thái không hợp lệ' }, { status: 400 });
    if (s !== current.status) { update.status = s; changes.push(`Trạng thái: ${current.status} → ${s}`); }
  }
  if (body.note !== undefined) {
    const n = clean(body.note, 3000);
    if (n !== (current.note ?? null)) { update.note = n; changes.push('Sửa ghi chú'); }
  }
  if (kind === 'franchise') {
    if (body.owner !== undefined) {
      const o = clean(body.owner, 80);
      if (o !== (current.owner ?? null)) { update.owner = o; changes.push(`Người phụ trách: ${o ?? '(trống)'}`); }
    }
    if (body.callback_date !== undefined) {
      const c = body.callback_date ? cleanDate(body.callback_date) : null;
      if (c !== (current.callback_date ?? null)) { update.callback_date = c; changes.push(`Hẹn gọi lại: ${c ?? '(bỏ)'}`); }
    }
  }

  if (!changes.length) return NextResponse.json({ ok: true, row: current });

  const history = Array.isArray(current.history) ? current.history : [];
  update.history = [...history, { at: new Date().toISOString(), by: auth.session.name || 'Admin', action: changes.join('; ') }].slice(-200);

  try {
    const row = await updateLead(kind, id, update);
    await appendLog({ user: auth.session.name, role: auth.session.role, action: `Cập nhật ${kind === 'franchise' ? 'lead nhượng quyền' : 'đặt chỗ'}`, target: `#${id} ${String(current.name ?? '')}: ${changes.join('; ')}` });
    return NextResponse.json({ ok: true, row });
  } catch (e) {
    console.error('[admin-leads]', e);
    return NextResponse.json({ error: 'Không cập nhật được dữ liệu khách.' }, { status: 500 });
  }
}
