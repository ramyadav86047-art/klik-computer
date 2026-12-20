import type { Metadata } from 'next';
import { getAuthenticatedAdmin } from '@/lib/auth';
import { getDraftContent, getPublishedContent } from '@/lib/db/repository';
import { ServicePageClient } from '@/components/ServicePageClient';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const published = await getPublishedContent();
  return {
    title: `${published.services.pageHeroTitle} | ${published.contact.instituteName}`,
    description:
      'Complete IT solutions under one roof at Klik Computer: Laptop & Desktop Repair, Computer Sales, Printer Services, CCTV Security Systems, Networking, Accessories & Hardware Components.',
    openGraph: {
      title: `${published.services.pageHeroTitle} — ${published.contact.instituteName}`,
      description: published.services.pageHeroSubtitle,
      type: 'website',
    },
  };
}

export default async function ServicePage({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string; category?: string }>;
}) {
  const params = await searchParams;
  const wantsPreview = params.preview === '1';

  let isPreview = false;
  let content = await getPublishedContent();

  if (wantsPreview) {
    const admin = await getAuthenticatedAdmin();
    if (admin) {
      content = await getDraftContent();
      isPreview = true;
    }
  }

  return (
    <ServicePageClient
      initialContent={content}
      initialCategoryId={params.category || 'all'}
      isPreview={isPreview}
    />
  );
}
