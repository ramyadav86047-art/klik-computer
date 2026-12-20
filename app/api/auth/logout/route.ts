import { NextRequest, NextResponse } from 'next/server';
import {
  clearSessionCookie,
  revokeAdminSession,
  SESSION_COOKIE_NAME,
} from '@/lib/auth';

export async function POST(req: NextRequest) {
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  revokeAdminSession(token);
  const res = NextResponse.json({ ok: true });
  clearSessionCookie(res, req);
  return res;
}
