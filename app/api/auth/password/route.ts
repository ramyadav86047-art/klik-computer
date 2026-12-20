import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  changeAdminPassword,
  requireAdmin,
  verifyCsrfRequest,
} from '@/lib/auth';

const PasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Enter your current password'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters').max(128),
});

export async function POST(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!verifyCsrfRequest(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }
  try {
    const parsed = PasswordSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid password input.' },
        { status: 400 }
      );
    }

    const result = await changeAdminPassword(
      parsed.data.currentPassword,
      parsed.data.newPassword,
      admin.username
    );
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Could not update password.' }, { status: 500 });
  }
}
