import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import sql from '@/lib/db';

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user || (session.user as any).role !== 'admin') return null;
  return session;
}

export async function GET(req: NextRequest) {
  if (!await requireAdmin()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const jobs = await sql(`
    SELECT j.*, (SELECT COUNT(*) FROM impact_applications WHERE job_id=j.id) AS app_count
    FROM impact_jobs j ORDER BY j.created_at DESC
  `);
  return NextResponse.json({ jobs });
}

export async function POST(req: NextRequest) {
  if (!await requireAdmin()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();
  const {
    title, category, location, region, type, salary, pay_min, pay_max, hours,
    description, full_description, requirements, benefits, tags,
    is_featured, is_urgent, status, dbs_required, driver_preferred, closing_date, start_date,
  } = body;

  if (!title) return NextResponse.json({ error: 'Job title is required.' }, { status: 400 });

  await sql(`
    INSERT INTO impact_jobs
      (title, category, location, region, type, salary, pay_min, pay_max, hours,
       description, full_description, requirements, benefits, tags,
       is_featured, is_urgent, status, dbs_required, driver_preferred, closing_date, start_date)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21)
  `, [
    title, category, location, region, type, salary,
    pay_min !== '' ? parseFloat(pay_min) : null,
    pay_max !== '' ? parseFloat(pay_max) : null,
    hours || null, description, full_description || null,
    requirements || null, benefits || null, tags || null,
    !!is_featured, !!is_urgent, status || 'draft',
    dbs_required || 'Enhanced DBS required',
    !!driver_preferred,
    closing_date || null, start_date || 'ASAP',
  ]);

  return NextResponse.json({ success: true, message: `Job "${title}" created successfully.` });
}
