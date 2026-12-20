import { NextRequest, NextResponse } from 'next/server';
import { getAdminSetupState, requireAdmin } from '@/lib/auth';
import { getStorageMode } from '@/lib/db/repository';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const [setup, admin, storageMode] = await Promise.all([
    getAdminSetupState(),
    requireAdmin(req),
    getStorageMode(),
  ]);

  return NextResponse.json({
    authenticated: Boolean(admin),
    username: admin?.username || null,
    isConfigured: setup.isConfigured,
    credentialSource: setup.source,
    storageMode,
  });
}
