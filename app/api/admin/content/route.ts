import { NextRequest, NextResponse } from 'next/server';
import {
  getDraftContent,
  getPublishedContent,
  getStorageMode,
  listEnquiries,
  saveDraftContent,
} from '@/lib/db/repository';
import { requireAdmin, verifyCsrfRequest } from '@/lib/auth';
import type { SiteContent } from '@/lib/cms-types';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const [draft, published, enquiries, storageMode] = await Promise.all([
    getDraftContent(),
    getPublishedContent(),
    listEnquiries(),
    getStorageMode(),
  ]);

  return NextResponse.json({
    draft,
    published,
    enquiriesCount: enquiries.length,
    newEnquiriesCount: enquiries.filter((e) => e.status === 'new').length,
    storageMode,
  });
}

export async function PUT(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!verifyCsrfRequest(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }
  try {
    const body = (await req.json()) as { content?: SiteContent };
    if (!body?.content || typeof body.content !== 'object') {
      return NextResponse.json({ error: 'Invalid content payload.' }, { status: 400 });
    }
    const saved = await saveDraftContent(body.content);
    return NextResponse.json({ ok: true, draft: saved });
  } catch {
    return NextResponse.json({ error: 'Failed to save draft changes.' }, { status: 500 });
  }
}
