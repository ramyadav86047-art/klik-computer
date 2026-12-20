import type { Metadata } from 'next';
import { AdminDashboardClient } from '@/components/admin/AdminDashboardClient';

export const metadata: Metadata = {
  title: 'Admin Dashboard | Klik Computer',
  description: 'Manage content, courses, repair/sales/services, special offers, gallery, enquiries, and theme settings for Klik Computer.',
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminDashboardClient />;
}
