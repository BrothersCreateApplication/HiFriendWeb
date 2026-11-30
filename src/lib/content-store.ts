const STORAGE_PREFIX = 'hf_content_';

export interface ContentEntry {
  value: string;
  updatedAt: number;
}

/* ─── localStorage (fast cache) ─── */

/** Get stored content or fallback */
export function getContent(key: string, fallback: string): string {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + key);
    if (!raw) return fallback;
    const entry = JSON.parse(raw) as ContentEntry;
    return entry.value;
  } catch {
    return fallback;
  }
}

/** Save content to localStorage and dispatch change event */
export function setContent(key: string, value: string): void {
  if (typeof window === 'undefined') return;
  const entry: ContentEntry = { value, updatedAt: Date.now() };
  localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(entry));
  window.dispatchEvent(
    new CustomEvent('hf-content-changed', { detail: { key, value } })
  );
  // Also persist to Supabase asynchronously
  persistToSupabase(key, value);
}

/** Reset a single content key back to its fallback */
export function resetContent(key: string): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_PREFIX + key);
  window.dispatchEvent(
    new CustomEvent('hf-content-changed', { detail: { key, value: null } })
  );
  // Also delete from Supabase
  deleteFromSupabase(key);
}

/* ─── Supabase sync ─── */

const API_BASE = '/api/content';

async function persistToSupabase(key: string, value: string): Promise<void> {
  try {
    await fetch(API_BASE, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: key, value }),
    });
  } catch {
    // Silent — localStorage still works offline
  }
}

async function deleteFromSupabase(key: string): Promise<void> {
  // For now, we just reset locally; Supabase delete via API if needed.
  // We'll support batch sync below.
}

/** Fetch content from Supabase on page load, merging with localStorage */
export async function fetchContentFromSupabase(): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    const res = await fetch(API_BASE);
    if (!res.ok) return;
    const serverData: Record<string, string> = await res.json();

    let changed = false;
    for (const [key, value] of Object.entries(serverData)) {
      if (!value) continue;
      // Don't overwrite local edits that are newer
      const localRaw = localStorage.getItem(STORAGE_PREFIX + key);
      if (localRaw) {
        const local = JSON.parse(localRaw) as ContentEntry;
        // If local has it, skip (local edits take priority)
        continue;
      }
      // Write to localStorage
      localStorage.setItem(
        STORAGE_PREFIX + key,
        JSON.stringify({ value, updatedAt: Date.now() })
      );
      changed = true;
    }

    if (changed) {
      window.dispatchEvent(new CustomEvent('hf-content-reset'));
    }
  } catch {
    // Silent — offline-first
  }
}

/* ─── Bulk operations ─── */

/** Reset all edited content and dispatch reset event */
export function resetAllContent(): void {
  if (typeof window === 'undefined') return;
  const keys = Object.keys(localStorage).filter((k) =>
    k.startsWith(STORAGE_PREFIX)
  );
  keys.forEach((k) => localStorage.removeItem(k));
  window.dispatchEvent(new CustomEvent('hf-content-reset'));
  // Also clear on server
  fetch(API_BASE, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ entries: keys.map(k => ({
      id: k.replace(STORAGE_PREFIX, ''),
      value: '',
    })) }),
  }).catch(() => {});
}

/** Get a summary of all edited content */
export function getAllEditedContent(): Record<string, ContentEntry> {
  if (typeof window === 'undefined') return {};
  const result: Record<string, ContentEntry> = {};
  const keys = Object.keys(localStorage).filter((k) =>
    k.startsWith(STORAGE_PREFIX)
  );
  keys.forEach((k) => {
    try {
      const raw = localStorage.getItem(k);
      if (raw) {
        result[k.replace(STORAGE_PREFIX, '')] = JSON.parse(raw);
      }
    } catch {
      // skip corrupted entries
    }
  });
  return result;
}

/** Export all edits as a downloadable JSON string */
export function exportContentAsJSON(): string {
  return JSON.stringify(getAllEditedContent(), null, 2);
}

/** Import edits from a JSON string, returns count of imported keys */
export function importContentFromJSON(json: string): number {
  try {
    const data = JSON.parse(json) as Record<string, ContentEntry>;
    let count = 0;
    const entries: { id: string; value: string }[] = [];
    Object.entries(data).forEach(([key, entry]) => {
      if (entry && typeof entry.value === 'string') {
        localStorage.setItem(
          STORAGE_PREFIX + key,
          JSON.stringify({ value: entry.value, updatedAt: Date.now() })
        );
        entries.push({ id: key, value: entry.value });
        count++;
      }
    });
    if (count > 0) {
      window.dispatchEvent(new CustomEvent('hf-content-reset'));
      // Batch sync to Supabase
      fetch(API_BASE, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entries }),
      }).catch(() => {});
    }
    return count;
  } catch {
    return 0;
  }
}

/** Get human-readable page/section from a content key */
export function parseContentKey(key: string): {
  page: string;
  section: string;
  label: string;
} {
  const parts = key.split('_');
  const page = parts[0] || 'unknown';
  const section = parts[1] || 'general';
  const label = parts.slice(2).join(' ') || key;
  return { page, section, label: label.replace(/-/g, ' ') };
}

/* ─── Init: fetch from Supabase on first load ─── */
// Auto-run once on client
if (typeof window !== 'undefined') {
  // Delay slightly so page renders with localStorage first
  setTimeout(() => {
    fetchContentFromSupabase();
  }, 500);
}
