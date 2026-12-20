import { NextRequest, NextResponse } from 'next/server';
import {
  getDraftContent,
  getPublishedContent,
  listEnquiries,
  restoreFullBackup,
} from '@/lib/db/repository';
import { requireAdmin, verifyCsrfRequest } from '@/lib/auth';
import { broadcastContentPublished } from '@/lib/live-updates';
import type { SiteContent } from '@/lib/cms-types';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const [draft, published, enquiries] = await Promise.all([
    getDraftContent(),
    getPublishedContent(),
    listEnquiries(),
  ]);

  const backup = {
    exportedAt: new Date().toISOString(),
    app: 'Klik Computer CMS',
    version: published.version,
    draft,
    published,
    enquiriesCount: enquiries.length,
  };

  return new NextResponse(JSON.stringify(backup, null, 2), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Content-Disposition': `attachment; filename="klik-computer-backup-${new Date()
        .toISOString()
        .slice(0, 10)}.json"`,
    },
  });
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!verifyCsrfRequest(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }
  try {
    const body = (await req.json()) as { draft?: SiteContent; published?: SiteContent };
    const candidate = body.draft || body.published;
    if (!candidate || typeof candidate !== 'object' || !Array.isArray(candidate.courses)) {
      return NextResponse.json(
        { error: 'Invalid backup file. Expected Klik Computer backup JSON.' },
        { status: 400 }
      );
    }
    const restored = await restoreFullBackup(candidate);
    broadcastContentPublished(restored.published.version);
    return NextResponse.json({ ok: true, ...restored });
  } catch {
    return NextResponse.json({ error: 'Failed to restore backup.' }, { status: 500 });
  }
}
