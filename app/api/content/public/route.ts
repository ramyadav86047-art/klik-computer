import { NextResponse } from 'next/server';
import { getPublishedContent } from '@/lib/db/repository';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const content = await getPublishedContent();
    return NextResponse.json(content, {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate',
      },
    });
  } catch {
    return NextResponse.json(
      { error: 'Unable to load published website content.' },
      { status: 500 }
    );
  }
}
