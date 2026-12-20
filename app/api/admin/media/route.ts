import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin, verifyCsrfRequest } from '@/lib/auth';
import type { MediaAsset } from '@/lib/cms-types';

const PUBLIC_DIR = path.resolve(process.cwd(), 'public');
const UPLOAD_DIR = process.env.UPLOAD_DIR
  ? path.resolve(process.env.UPLOAD_DIR)
  : path.join(PUBLIC_DIR, 'uploads');
const BUILTIN_IMAGES_DIR = path.join(PUBLIC_DIR, 'images');
const REF_IMAGES_DIR = path.join(PUBLIC_DIR, 'assets', 'aistudio');

const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif']);
const ALLOWED_MIME = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

function ensureDir(dir: string) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function readAssetsFromDir(
  dir: string,
  urlPrefix: string,
  source: MediaAsset['source']
): MediaAsset[] {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir);
  const assets: MediaAsset[] = [];
  for (const name of entries) {
    const ext = path.extname(name).toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) continue;
    const full = path.join(dir, name);
    try {
      const stat = fs.statSync(full);
      if (!stat.isFile()) continue;
      assets.push({
        filename: name,
        url: `${urlPrefix}/${name}`,
        sizeBytes: stat.size,
        source,
        createdAt: stat.mtime.toISOString(),
      });
    } catch {
      // Ignore unreadable file
    }
  }
  return assets;
}

export async function GET(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  ensureDir(UPLOAD_DIR);
  const assets = [
    ...readAssetsFromDir(UPLOAD_DIR, '/uploads', 'upload'),
    ...readAssetsFromDir(BUILTIN_IMAGES_DIR, '/images', 'builtin'),
    ...readAssetsFromDir(REF_IMAGES_DIR, '/assets/aistudio', 'reference'),
  ].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return NextResponse.json({ assets });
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
    ensureDir(UPLOAD_DIR);
    const formData = await req.formData();
    const file = formData.get('file');
    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'Please select an image file.' }, { status: 400 });
    }
    if (!ALLOWED_MIME.has(file.type)) {
      return NextResponse.json(
        { error: 'Only JPG, PNG, WebP, and GIF images are allowed.' },
        { status: 400 }
      );
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: 'Image must be 5 MB or smaller.' },
        { status: 400 }
      );
    }
    const ext = path.extname(file.name).toLowerCase() || '.jpg';
    const safeExt = ALLOWED_EXTENSIONS.has(ext) ? ext : '.jpg';
    const safeName = `klik-${Date.now()}-${crypto.randomBytes(6).toString('hex')}${safeExt}`;
    const targetPath = path.resolve(UPLOAD_DIR, safeName);
    if (!targetPath.startsWith(UPLOAD_DIR + path.sep)) {
      return NextResponse.json({ error: 'Invalid target path.' }, { status: 400 });
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    fs.writeFileSync(targetPath, bytes);

    return NextResponse.json({
      ok: true,
      asset: {
        filename: safeName,
        url: `/uploads/${safeName}`,
        sizeBytes: bytes.length,
        source: 'upload' as const,
        createdAt: new Date().toISOString(),
      },
    });
  } catch {
    return NextResponse.json({ error: 'Image upload failed.' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!verifyCsrfRequest(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }
  const filename = req.nextUrl.searchParams.get('filename');
  if (!filename || filename.includes('/') || filename.includes('\\') || filename.includes('..')) {
    return NextResponse.json({ error: 'Invalid filename.' }, { status: 400 });
  }
  const resolved = path.resolve(UPLOAD_DIR, path.basename(filename));
  if (!resolved.startsWith(UPLOAD_DIR + path.sep)) {
    return NextResponse.json({ error: 'Forbidden path.' }, { status: 403 });
  }
  if (!fs.existsSync(resolved)) {
    return NextResponse.json({ error: 'File not found in uploads library.' }, { status: 404 });
  }
  fs.unlinkSync(resolved);
  return NextResponse.json({ ok: true });
}
