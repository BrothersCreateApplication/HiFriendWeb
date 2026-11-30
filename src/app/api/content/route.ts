import { NextRequest, NextResponse } from 'next/server';
import { getSupabase } from '@/lib/supabase';
import crypto from 'crypto';

interface ContentRow {
  id: string;
  value: string;
  updated_at: string;
}

/* ─── helpers ─── */

function getTokenSecret(): string {
  const secret = process.env.TOKEN_SECRET;
  if (!secret) {
    throw new Error(
      'Missing required environment variable: TOKEN_SECRET. ' +
      'Set it in Vercel Dashboard > Environment Variables.'
    );
  }
  return secret;
}

function getTokenFromCookie(req: NextRequest): string | null {
  const cookie = req.cookies.get('admin_token');
  return cookie?.value ?? null;
}

function verifyToken(token: string): boolean {
  try {
    const secret = getTokenSecret();
    const [payloadB64, signature] = token.split('.');
    if (!payloadB64 || !signature) return false;

    const expectedSig = crypto.createHmac('sha256', secret)
      .update(payloadB64)
      .digest('hex');

    const sigBuf = Buffer.from(signature, 'hex');
    const expBuf = Buffer.from(expectedSig, 'hex');
    if (sigBuf.length !== expBuf.length) return false;
    if (!crypto.timingSafeEqual(sigBuf, expBuf)) return false;

    const payload = JSON.parse(Buffer.from(payloadB64, 'base64').toString());
    return Date.now() < payload.exp;
  } catch {
    return false;
  }
}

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
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const map: Record<string, string> = {};
    if (data) {
      for (const row of data as ContentRow[]) {
        map[row.id] = row.value;
      }
    }

    return NextResponse.json(map);
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Unknown error';
    return NextResponse.json({ error: msg, note: 'Supabase not configured' }, { status: 500 });
  }
}

/* ─── Input validation ─── */

const MAX_CONTENT_KEY_LENGTH = 200;
const MAX_CONTENT_VALUE_LENGTH = 50000;

function validateContentKey(id: unknown): id is string {
  return typeof id === 'string' && id.length > 0 && id.length <= MAX_CONTENT_KEY_LENGTH;
}

function validateContentValue(value: unknown): value is string {
  return typeof value === 'string' && value.length <= MAX_CONTENT_VALUE_LENGTH;
}

/* ─── PUT /api/content → upsert a single entry (admin only) ─── */
export async function PUT(req: NextRequest) {
  const token = getTokenFromCookie(req);
  if (!token || !verifyToken(token)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id, value } = await req.json();
  if (!validateContentKey(id) || !validateContentValue(value)) {
    return NextResponse.json(
      { error: 'Missing or invalid id/value. Value max 50KB.' },
      { status: 400 },
    );
  }

  const sanitized = sanitizeContent(value);

  const { error } = await (getSupabase().from('site_content') as any)
    .upsert({ id, value: sanitized, updated_at: new Date().toISOString() })
    .eq('id', id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

/* ─── PATCH /api/content → batch upsert (admin only) ─── */
export async function PATCH(req: NextRequest) {
  const token = getTokenFromCookie(req);
  if (!token || !verifyToken(token)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { entries } = await req.json();
  if (!Array.isArray(entries) || entries.length === 0) {
    return NextResponse.json({ error: 'Missing entries array' }, { status: 400 });
  }

  if (entries.length > 500) {
    return NextResponse.json({ error: 'Batch limit: 500 entries max' }, { status: 400 });
  }

  const now = new Date().toISOString();
  const rows = entries.map((e: { id: string; value: string }) => ({
    id: e.id,
    value: e.value ? sanitizeContent(e.value) : '',
    updated_at: now,
  }));

  const { error } = await (getSupabase().from('site_content') as any).upsert(rows);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, count: rows.length });
}
