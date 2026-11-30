'use client';
// Gửi form khách về server. Ghi nhớ nguồn quảng cáo (utm) và trang đầu tiên khách vào web.

const KEY = 'hf_first_touch';

type FirstTouch = { utm_source?: string; utm_medium?: string; utm_campaign?: string; landing_page?: string };

function firstTouch(): FirstTouch {
  if (typeof window === 'undefined') return {};
  try {
    const saved = sessionStorage.getItem(KEY);
    const params = new URLSearchParams(window.location.search);
    const fromUrl: FirstTouch = {};
    for (const k of ['utm_source', 'utm_medium', 'utm_campaign'] as const) {
      const v = params.get(k);
      if (v) fromUrl[k] = v;
    }
    if (saved) {
      const s = JSON.parse(saved) as FirstTouch;
      // Có utm mới trên URL thì cập nhật nguồn, giữ trang đầu tiên
      if (fromUrl.utm_source) {
        const merged = { ...s, ...fromUrl };
        sessionStorage.setItem(KEY, JSON.stringify(merged));
        return merged;
      }
      return s;
    }
    const ft = { ...fromUrl, landing_page: window.location.pathname };
    sessionStorage.setItem(KEY, JSON.stringify(ft));
    return ft;
  } catch {
    return {};
  }
}

/** Gọi sớm (khi trang tải) để ghi nhận trang đầu tiên + utm. */
export function rememberFirstTouch(): void {
  firstTouch();
}

export type LeadPayload = Record<string, string | number | null | undefined> & {
  kind: 'franchise' | 'booking';
  form: string;
  name: string;
};

/** Trả về null nếu thành công, hoặc câu báo lỗi tiếng Việt để hiện cho khách. */
export async function submitLead(payload: LeadPayload): Promise<string | null> {
  try {
    const res = await fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...firstTouch(), page: window.location.pathname, ...payload }),
    });
    if (res.ok) return null;
    const data = await res.json().catch(() => ({}));
    return (data && data.error) || 'Chưa gửi được, vui lòng thử lại.';
  } catch {
    return 'Mất kết nối, vui lòng kiểm tra mạng và thử lại.';
  }
}
