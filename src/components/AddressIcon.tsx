// Icon địa chỉ của Hi Friends (Fen chốt 17/11/2026): mũi tên tam giác cắm xuống trên vệt nền nghiêng.
// Vẽ lại từ ảnh gốc icons/icon-dia-chi.png; màu theo chữ (currentColor) hoặc truyền color.
export default function AddressIcon({ className = "", color }: { className?: string; color?: string }) {
  return (
    <svg viewBox="300 300 1480 1360" fill={color ?? "currentColor"} aria-hidden="true" className={className}>
      <path d="M462 636 L1449 325 L924 1421 L1748 1444 L326 1637 C380 1615 480 1520 597 1412 L866 1420 C700 1110 470 660 462 636 Z" />
    </svg>
  );
}
