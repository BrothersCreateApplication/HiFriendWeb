// Mã đo lường GA4 + Facebook Pixel (26/11/2026). ID nhập ở trang admin > Thông tin website > Đo lường.
// Chỉ nạp khi có ID hợp lệ. Không chạy trong trang quản trị.
import Script from "next/script";

export default function Tracking({ ga4, fbPixel }: { ga4?: string; fbPixel?: string }) {
  const g = ga4 && /^G-[A-Z0-9]{4,15}$/i.test(ga4.trim()) ? ga4.trim().toUpperCase() : "";
  const p = fbPixel && /^\d{6,20}$/.test(fbPixel.trim()) ? fbPixel.trim() : "";
  if (!g && !p) return null;
  return (
    <>
      {g && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${g}`} strategy="afterInteractive" />
          <Script id="hf-ga4" strategy="afterInteractive">
            {`if(!location.pathname.startsWith('/admin')){window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${g}');}`}
          </Script>
        </>
      )}
      {p && (
        <Script id="hf-pixel" strategy="afterInteractive">
          {`if(!location.pathname.startsWith('/admin')){!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${p}');fbq('track','PageView');}`}
        </Script>
      )}
    </>
  );
}
