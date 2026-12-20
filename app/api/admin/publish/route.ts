import { NextRequest, NextResponse } from 'next/server';
import { publishDraftContent } from '@/lib/db/repository';
import { requireAdmin, verifyCsrfRequest } from '@/lib/auth';
import { broadcastContentPublished } from '@/lib/live-updates';

export async function POST(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!verifyCsrfRequest(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }
  try {
    const published = await publishDraftContent();
    broadcastContentPublished(published.version);
    return NextResponse.json({ ok: true, published });
  } catch {
    return NextResponse.json({ error: 'Failed to publish changes.' }, { status: 500 });
  }
}
