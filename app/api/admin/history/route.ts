import { NextRequest, NextResponse } from 'next/server';
import { listVersionHistory, restoreVersionToDraft } from '@/lib/db/repository';
import { requireAdmin, verifyCsrfRequest } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const history = await listVersionHistory();
  return NextResponse.json({ history });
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
    const body = (await req.json()) as { version?: number };
    const version = Number(body?.version);
    if (!Number.isFinite(version) || version < 1) {
      return NextResponse.json({ error: 'Valid version number required.' }, { status: 400 });
    }
    const restored = await restoreVersionToDraft(version);
    if (!restored) {
      return NextResponse.json({ error: 'Version not found in history.' }, { status: 404 });
    }
    return NextResponse.json({ ok: true, draft: restored });
  } catch {
    return NextResponse.json({ error: 'Failed to restore version.' }, { status: 500 });
  }
}
