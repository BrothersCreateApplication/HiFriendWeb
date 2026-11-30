import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Security headers middleware — applies to all responses.
 *
 * Content-Security-Policy (CSP):
 *   - script-src: 'self' only — no inline scripts unless Next.js nonce.
 *     Next.js App Router uses inline bundles for RSC; 'unsafe-inline' is
 *     required for those chunks. In a stricter setup, enable the
 *     `strict-dynamic` + nonce approach (see next.config CSP).
 *   - img-src: 'self' data: https: — allows Data URIs (used by image
 *     editor) and remote images (store photos from hifriends.vn).
 *   - style-src: 'self' 'unsafe-inline' — required by Tailwind / Next.js.
 *   - frame-ancestors: 'none' — prevent clickjacking.
 *   - form-action: 'self' — restrict form submissions to own origin.
 */

const scriptSources = [
  "'self'",
  "'unsafe-inline'",
  ...(process.env.NODE_ENV === "development" ? ["'unsafe-eval'"] : []),
  "https://www.googletagmanager.com",
  "https://connect.facebook.net",
].join(" ");

const CSP = [
  "default-src 'self'",
  // Next.js cần inline bootstrap; unsafe-eval chỉ bật ở môi trường dev.
  `script-src ${scriptSources}`,
  "connect-src 'self' https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com https://www.facebook.com https://connect.facebook.net",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "media-src 'self' https:",
  "frame-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "manifest-src 'self'",
  "worker-src 'self' blob:",
  "upgrade-insecure-requests",
].join('; ');

const SECURITY_HEADERS: Record<string, string> = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-XSS-Protection': '0',            // deprecated but disables legacy broken behavior
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=(), bluetooth=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'X-Permitted-Cross-Domain-Policies': 'none',
  'Content-Security-Policy': CSP,
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
};

export function middleware(_req: NextRequest) {
  const res = NextResponse.next();

  for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
    res.headers.set(key, value);
  }

  return res;
}

export const config = {
  matcher: [
    /*
     * Apply to all routes except:
     * - _next/static (Next.js static files)
     * - _next/image (Next.js image optimization)
     * - favicon.ico / other common files
     */
    {
      source: '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
      missing: [
        { type: 'header', key: 'next-router-prefetch' },
        { type: 'header', key: 'purpose', value: 'prefetch' },
      ],
    },
  ],
};
