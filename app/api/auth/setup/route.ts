import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  claimFirstAdmin,
  createAdminSession,
  getAdminSetupState,
  setSessionCookie,
  verifyCsrfRequest,
} from '@/lib/auth';

const SetupSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, 'Username must be at least 3 characters')
    .max(50)
    .regex(/^[a-zA-Z0-9._-]+$/, 'Use letters, numbers, dots, underscores, or hyphens'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128),
});

export async function POST(req: NextRequest) {
  if (!verifyCsrfRequest(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }
  const setup = await getAdminSetupState();
  if (setup.isConfigured) {
    return NextResponse.json(
      { error: 'Admin setup is already completed and locked.' },
      { status: 403 }
    );
  }

  try {
    const parsed = SetupSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid setup data.' },
        { status: 400 }
      );
    }

    await claimFirstAdmin(parsed.data.username, parsed.data.password);
    const token = createAdminSession(parsed.data.username);
    const res = NextResponse.json({ ok: true, username: parsed.data.username });
    setSessionCookie(res, token, req);
    return res;
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unable to complete setup.';
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
