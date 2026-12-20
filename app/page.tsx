import type { Metadata } from 'next';
import { getAuthenticatedAdmin } from '@/lib/auth';
import { getDraftContent, getPublishedContent } from '@/lib/db/repository';
import { PublicSiteClient } from '@/components/PublicSiteClient';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const published = await getPublishedContent();
  return {
    title: published.seo.title,
    description: published.seo.description,
    keywords: published.seo.keywords,
    openGraph: {
      title: published.seo.ogTitle || published.seo.title,
      description: published.seo.ogDescription || published.seo.description,
      type: 'website',
    },
  };
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string }>;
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

  return <PublicSiteClient initialContent={content} isPreview={isPreview} />;
}
