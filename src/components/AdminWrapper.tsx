'use client';

import { AdminProvider } from '@/contexts/AdminContext';

export default function AdminWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdminProvider>{children}</AdminProvider>;
}
