import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import sql from '@/lib/db';

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user || (session.user as any).role !== 'admin') return null;
  return session;
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  if (!await requireAdmin()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const id = parseInt(params.id, 10);
  if (!id) return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });

  const body = await req.json();

  // If this is just a status toggle
  if (body._toggle) {
    await sql(`UPDATE impact_jobs SET status=$1, updated_at=NOW() WHERE id=$2`, [body.status, id]);
    return NextResponse.json({ success: true, message: 'Job status updated.' });
  }

  const {
    title, category, location, region, type, salary, pay_min, pay_max, hours,
    description, full_description, requirements, benefits, tags,
    is_featured, is_urgent, status, dbs_required, driver_preferred, closing_date, start_date,
  } = body;

  if (!title) return NextResponse.json({ error: 'Job title is required.' }, { status: 400 });

  await sql(`
    UPDATE impact_jobs SET
      title=$1, category=$2, location=$3, region=$4, type=$5, salary=$6,
      pay_min=$7, pay_max=$8, hours=$9, description=$10, full_description=$11,
      requirements=$12, benefits=$13, tags=$14, is_featured=$15, is_urgent=$16,
      status=$17, dbs_required=$18, driver_preferred=$19, closing_date=$20, start_date=$21,
      updated_at=NOW()
    WHERE id=$22
  `, [
    title, category, location, region, type, salary,
    pay_min !== '' && pay_min !== null ? parseFloat(pay_min) : null,
    pay_max !== '' && pay_max !== null ? parseFloat(pay_max) : null,
    hours || null, description, full_description || null,
    requirements || null, benefits || null, tags || null,
    !!is_featured, !!is_urgent, status || 'draft',
    dbs_required || 'Enhanced DBS required',
    !!driver_preferred,
    closing_date || null, start_date || 'ASAP',
    id,
  ]);

  return NextResponse.json({ success: true, message: 'Job updated successfully.' });
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  if (!await requireAdmin()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const id = parseInt(params.id, 10);
  if (!id) return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });

  await sql(`DELETE FROM impact_jobs WHERE id=$1`, [id]);
  return NextResponse.json({ success: true, message: 'Job deleted.' });
}
