import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  addEnquiry,
  deleteEnquiry,
  listEnquiries,
  updateEnquiryStatus,
} from '@/lib/db/repository';
import { requireAdmin, verifyCsrfRequest } from '@/lib/auth';

const CreateEnquirySchema = z.object({
  studentName: z.string().trim().min(2, 'Please enter your full name').max(120),
  mobileNumber: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{10,15}$/, 'Please enter a valid 10-digit mobile number'),
  courseName: z.string().trim().min(2, 'Please select a course').max(140),
  message: z.string().trim().max(1000).optional().default(''),
});

const UpdateEnquirySchema = z.object({
  id: z.string().min(1),
  status: z.enum(['new', 'contacted', 'enrolled', 'closed']),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = CreateEnquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid enquiry details.' },
        { status: 400 }
      );
    }

    const created = await addEnquiry(parsed.data);
    return NextResponse.json({ ok: true, enquiry: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: 'Unable to submit enquiry right now. Please try again.' },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const enquiries = await listEnquiries();
  return NextResponse.json({ enquiries });
}

export async function PATCH(req: NextRequest) {
  const admin = await requireAdmin(req);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!verifyCsrfRequest(req)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }
  try {
    const parsed = UpdateEnquirySchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid update payload.' }, { status: 400 });
    }
    const updated = await updateEnquiryStatus(parsed.data.id, parsed.data.status);
    if (!updated) {
      return NextResponse.json({ error: 'Enquiry not found.' }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Failed to update enquiry.' }, { status: 500 });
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
  const id = req.nextUrl.searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'Missing enquiry ID.' }, { status: 400 });
  }
  const ok = await deleteEnquiry(id);
  if (!ok) {
    return NextResponse.json({ error: 'Enquiry not found.' }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
