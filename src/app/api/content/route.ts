import { NextRequest, NextResponse } from 'next/server';
import { getSupabase } from '@/lib/supabase';
import { requireAdmin } from '@/lib/admin-auth';

interface ContentRow {
  id: string;
  value: string;
  updated_at: string;
}

/* ─── helpers ─── */

/** Sanitize text content: strip HTML tags to prevent stored XSS */
function sanitizeContent(value: string): string {
  return value
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/* ─── GET /api/content → fetch all content from Supabase ─── */
export async function GET() {
  try {
    const { data, error } = await getSupabase()
      .from('site_content')
      .select('id, value, updated_at');

    if (error) {
      console.error('[content]', error);
      return NextResponse.json({ error: 'Không tải được nội dung.' }, { status: 500 });
    }

    const map: Record<string, string> = {};
    if (data) {
      for (const row of data as ContentRow[]) {
        map[row.id] = row.value;
      }
    }

    return NextResponse.json(map, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    console.error('[content]', e);
    return NextResponse.json({ error: 'Không tải được nội dung.' }, { status: 500 });
  }
}

/* ─── Input validation ─── */

const MAX_CONTENT_KEY_LENGTH = 200;
const MAX_CONTENT_VALUE_LENGTH = 50000;

function validateContentKey(id: unknown): id is string {
  return typeof id === 'string' && /^[a-zA-Z0-9_.:-]{1,200}$/.test(id) && id.length <= MAX_CONTENT_KEY_LENGTH;
}

function validateContentValue(value: unknown): value is string {
  return typeof value === 'string' && value.length <= MAX_CONTENT_VALUE_LENGTH;
}

/* ─── PUT /api/content → upsert a single entry (admin only) ─── */
export async function PUT(req: NextRequest) {
  const auth = await requireAdmin(req, 'content');
  if (auth.res) return auth.res;

  const contentLength = Number(req.headers.get('content-length') ?? 0);
  if (contentLength > MAX_CONTENT_VALUE_LENGTH + 2_000) {
    return NextResponse.json({ error: 'Dữ liệu quá lớn.' }, { status: 413 });
  }
  const { id, value } = await req.json().catch(() => ({}));
  if (!validateContentKey(id) || !validateContentValue(value)) {
    return NextResponse.json(
      { error: 'Missing or invalid id/value. Value max 50KB.' },
      { status: 400 },
    );
  }

  const sanitized = sanitizeContent(value);

  const { error } = await getSupabase()
    .from('site_content')
    .upsert({ id, value: sanitized, updated_at: new Date().toISOString() });

  if (error) {
    console.error('[content]', error);
    return NextResponse.json({ error: 'Không lưu được nội dung.' }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

/* ─── PATCH /api/content → batch upsert (admin only) ─── */
export async function PATCH(req: NextRequest) {
  const auth = await requireAdmin(req, 'content');
  if (auth.res) return auth.res;

  const contentLength = Number(req.headers.get('content-length') ?? 0);
  if (contentLength > 2_000_000) {
    return NextResponse.json({ error: 'Dữ liệu quá lớn.' }, { status: 413 });
  }
  const { entries } = await req.json().catch(() => ({}));
  if (!Array.isArray(entries) || entries.length === 0) {
    return NextResponse.json({ error: 'Missing entries array' }, { status: 400 });
  }

  if (entries.length > 500) {
    return NextResponse.json({ error: 'Batch limit: 500 entries max' }, { status: 400 });
  }

  const now = new Date().toISOString();
  const rows: { id: string; value: string; updated_at: string }[] = [];
  for (const entry of entries) {
    const id = typeof entry === 'object' && entry ? (entry as { id?: unknown }).id : null;
    const value = typeof entry === 'object' && entry ? (entry as { value?: unknown }).value : null;
    if (!validateContentKey(id) || !validateContentValue(value)) {
      return NextResponse.json({ error: 'Batch chứa id/value không hợp lệ.' }, { status: 400 });
    }
    rows.push({ id, value: value ? sanitizeContent(value) : '', updated_at: now });
  }

  const { error } = await getSupabase().from('site_content').upsert(rows);

  if (error) {
    console.error('[content]', error);
    return NextResponse.json({ error: 'Không lưu được nội dung.' }, { status: 500 });
  }

  return NextResponse.json({ ok: true, count: rows.length });
}
