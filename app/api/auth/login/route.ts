import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  checkLoginRateLimit,
  createAdminSession,
  getAdminSetupState,
  getClientIp,
  recordFailedLogin,
  resetLoginAttempts,
  setSessionCookie,
  verifyAdminCredentials,
  verifyCsrfRequest,
} from '@/lib/auth';

const LoginSchema = z.object({
  username: z.string().trim().min(1, 'Enter your username'),
  password: z.string().min(1, 'Enter your password'),
});

export async function POST(req: NextRequest) {
  if (!verifyCsrfRequest(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  const setup = await getAdminSetupState();
  if (!setup.isConfigured) {
    return NextResponse.json(
      { error: 'First-time admin setup has not been completed yet.' },
      { status: 400 }
    );
  }

  const ip = getClientIp(req);
  const limit = checkLoginRateLimit(ip);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `Too many failed attempts. Please wait ${limit.retryMinutes} minute(s) before trying again.`,
      },
      { status: 429 }
    );
  }

  try {
    const parsed = LoginSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Enter valid credentials.' },
        { status: 400 }
      );
    }

    const result = await verifyAdminCredentials(parsed.data.username, parsed.data.password);
    if (!result.ok || !result.username) {
      recordFailedLogin(ip);
      const next = checkLoginRateLimit(ip);
      return NextResponse.json(
        {
          error:
            next.remaining > 0
              ? `Invalid username or password. ${next.remaining} attempt(s) remaining.`
              : `Too many failed attempts. Please try again in ${next.retryMinutes} minute(s).`,
        },
        { status: 401 }
      );
    }

    resetLoginAttempts(ip);
    const token = createAdminSession(result.username);
    const res = NextResponse.json({ ok: true, username: result.username });
    setSessionCookie(res, token, req);
    return res;
  } catch {
    return NextResponse.json({ error: 'Unable to process login.' }, { status: 500 });
  }
}
