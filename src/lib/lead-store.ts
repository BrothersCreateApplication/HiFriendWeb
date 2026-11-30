import "server-only";

// Nơi lưu 2 kho data khách. Tự chọn:
//   - Có SUPABASE_URL + SUPABASE_SERVICE_KEY → lưu trên Supabase.
//   - Chưa có → lưu file JSON trong thư mục data/ của web (mỗi kho 1 file riêng):
//       data/franchise_leads.json  (data nhượng quyền)
//       data/game_bookings.json    (data đặt chỗ chơi game)
// Chế độ file chỉ dùng được khi web chạy trên máy chủ riêng (VPS / máy tính), KHÔNG dùng được trên Vercel.
// Khi cập nhật web, KHÔNG xoá/ghi đè thư mục data/.
import { promises as fs } from 'fs';
import path from 'path';
import { getSupabase } from '@/lib/supabase';
import { TABLE, supabaseConfigured, type LeadKind } from '@/lib/leads-server';

export type Row = Record<string, unknown> & { id: number; created_at: string; status: string; history: unknown[] };

export type ListFilter = { status?: string | null; branch?: string | null; day?: string | null; from?: string | null; to?: string | null };

export function storageMode(): 'supabase' | 'file' {
  return supabaseConfigured() ? 'supabase' : 'file';
}

/* ─── Chế độ file ─── */

const DATA_DIR = process.env.LEADS_DATA_DIR || path.join(process.cwd(), 'data');
const fileOf = (kind: LeadKind) => path.join(DATA_DIR, `${TABLE[kind]}.json`);

// Ghi tuần tự từng kho để 2 khách gửi cùng lúc không đè mất dữ liệu của nhau
const queues: Record<LeadKind, Promise<unknown>> = { franchise: Promise.resolve(), booking: Promise.resolve() };
function serialize<T>(kind: LeadKind, job: () => Promise<T>): Promise<T> {
  const next = queues[kind].then(job, job);
  queues[kind] = next.catch(() => undefined);
  return next;
}

async function readFile(kind: LeadKind): Promise<Row[]> {
  try {
    const txt = await fs.readFile(fileOf(kind), 'utf8');
    const data = JSON.parse(txt);
    return Array.isArray(data) ? data : [];
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') return [];
    throw new Error(`Không đọc được file ${path.basename(fileOf(kind))}: ${(e as Error).message}`);
  }
}

async function writeFile(kind: LeadKind, rows: Row[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const target = fileOf(kind);
  const tmp = `${target}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(rows, null, 1), 'utf8');
  // Giữ 1 bản trước đó phòng trường hợp file hỏng
  try { await fs.copyFile(target, `${target}.bak`); } catch { /* lần đầu chưa có file */ }
  await fs.rename(tmp, target);
}

function vnDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' });
}

/* ─── API chung ─── */

export async function insertLead(kind: LeadKind, row: Record<string, unknown>): Promise<void> {
  if (storageMode() === 'supabase') {
    const { error } = await getSupabase().from(TABLE[kind]).insert(row);
    if (error) throw new Error(error.message);
    return;
  }
  await serialize(kind, async () => {
    const rows = await readFile(kind);
    const id = rows.reduce((m, r) => Math.max(m, Number(r.id) || 0), 0) + 1;
    rows.push({ status: 'Mới', ...row, id, created_at: new Date().toISOString(), history: (row.history as unknown[]) ?? [] } as Row);
    await writeFile(kind, rows);
  });
}

export async function listLeads(kind: LeadKind, f: ListFilter = {}): Promise<Row[]> {
  if (storageMode() === 'supabase') {
    let q = getSupabase().from(TABLE[kind]).select('*').order('created_at', { ascending: false }).limit(5000);
    if (f.status) q = q.eq('status', f.status);
    if (f.branch) q = q.eq('branch', f.branch);
    if (f.day) q = q.eq('visit_date', f.day);
    if (f.from) q = q.gte('created_at', `${f.from}T00:00:00+07:00`);
    if (f.to) q = q.lte('created_at', `${f.to}T23:59:59+07:00`);
    const { data, error } = await q;
    if (error) throw new Error(error.message);
    return (data ?? []) as Row[];
  }
  const rows = await readFile(kind);
  return rows
    .filter((r) =>
      (!f.status || r.status === f.status) &&
      (!f.branch || r.branch === f.branch) &&
      (!f.day || r.visit_date === f.day) &&
      (!f.from || vnDate(r.created_at) >= f.from) &&
      (!f.to || vnDate(r.created_at) <= f.to))
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export async function getLead(kind: LeadKind, id: number): Promise<Row | null> {
  if (storageMode() === 'supabase') {
    const { data, error } = await getSupabase().from(TABLE[kind]).select('*').eq('id', id).single();
    if (error) return null;
    return data as Row;
  }
  const rows = await readFile(kind);
  return rows.find((r) => Number(r.id) === id) ?? null;
}

export async function updateLead(kind: LeadKind, id: number, update: Record<string, unknown>): Promise<Row> {
  if (storageMode() === 'supabase') {
    const { data, error } = await getSupabase().from(TABLE[kind]).update(update).eq('id', id).select('*').single();
    if (error) throw new Error(error.message);
    return data as Row;
  }
  return serialize(kind, async () => {
    const rows = await readFile(kind);
    const i = rows.findIndex((r) => Number(r.id) === id);
    if (i < 0) throw new Error('Không tìm thấy bản ghi');
    rows[i] = { ...rows[i], ...update } as Row;
    await writeFile(kind, rows);
    return rows[i];
  });
}
