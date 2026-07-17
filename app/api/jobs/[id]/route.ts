import { NextRequest, NextResponse } from 'next/server';
import sql from '@/lib/db';

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const id = parseInt(params.id, 10);
  if (!id) return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });

  const rows = await sql(`SELECT * FROM impact_jobs WHERE id=$1 AND status='active'`, [id]);
  if (!rows.length) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  // Increment views
  sql(`UPDATE impact_jobs SET views = views + 1 WHERE id=$1`, [id]).catch(() => {});

  return NextResponse.json({ job: rows[0] });
}
