import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import sql from '@/lib/db';

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user || (session.user as any).role !== 'admin') return null;
  return session;
}

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  if (!await requireAdmin()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const id = parseInt(params.id, 10);
  if (!id) return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });

  const rows = await sql(
    `SELECT a.*, CONCAT(a.first_name,' ',a.last_name) AS full_name, j.title AS job_title, j.location AS job_location
     FROM impact_applications a JOIN impact_jobs j ON a.job_id=j.id WHERE a.id=$1`,
    [id]
  );
  if (!rows.length) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  return NextResponse.json({ application: rows[0] });
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  if (!await requireAdmin()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const id = parseInt(params.id, 10);
  if (!id) return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });

  const body = await req.json();
  const validStatuses = ['new','review','interview','offered','hired','rejected'];

  if (body.status !== undefined && body.admin_notes !== undefined) {
    // Update both
    await sql(`UPDATE impact_applications SET status=$1, admin_notes=$2, updated_at=NOW() WHERE id=$3`, [body.status, body.admin_notes, id]);
    return NextResponse.json({ success: true, message: 'Application updated.' });
  }

  if (body.status !== undefined) {
    if (!validStatuses.includes(body.status)) return NextResponse.json({ error: 'Invalid status.' }, { status: 400 });
    await sql(`UPDATE impact_applications SET status=$1, updated_at=NOW() WHERE id=$2`, [body.status, id]);
    return NextResponse.json({ success: true, message: 'Status updated.' });
  }

  if (body.admin_notes !== undefined) {
    await sql(`UPDATE impact_applications SET admin_notes=$1, updated_at=NOW() WHERE id=$2`, [body.admin_notes, id]);
    return NextResponse.json({ success: true, message: 'Notes saved.' });
  }

  return NextResponse.json({ error: 'Nothing to update.' }, { status: 400 });
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  if (!await requireAdmin()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const id = parseInt(params.id, 10);
  if (!id) return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });

  await sql(`DELETE FROM impact_applications WHERE id=$1`, [id]);
  return NextResponse.json({ success: true, message: 'Application deleted.' });
}
