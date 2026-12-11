import type { Metadata } from 'next';
import AdminNav from '@/components/admin/AdminNav';
import { getAdmin } from '@/lib/auth';

export const metadata: Metadata = { title: 'Admin', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await getAdmin().catch(() => null);
  if (!admin) return <>{children}</>; // login page (middleware already blocks everything else)
  return <div className="min-h-screen md:flex"><AdminNav name={admin.name || admin.email} /><div className="min-w-0 flex-1 p-4 md:p-8">{children}</div></div>;
}
