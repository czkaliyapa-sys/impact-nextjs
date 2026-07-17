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

  const sp = req.nextUrl.searchParams;
  const status = sp.get('status') ?? 'all';
  const jobId = sp.get('job_id') ? parseInt(sp.get('job_id')!, 10) : 0;
  const q = sp.get('q') ?? '';

  const conditions: string[] = ['1=1'];
  const params: (string | number)[] = [];
  let pIdx = 1;

  if (status !== 'all') { conditions.push(`a.status=$${pIdx++}`); params.push(status); }
  if (jobId) { conditions.push(`a.job_id=$${pIdx++}`); params.push(jobId); }
  if (q) {
    const like = `%${q}%`;
    conditions.push(`(a.first_name ILIKE $${pIdx} OR a.last_name ILIKE $${pIdx+1} OR a.email ILIKE $${pIdx+2} OR a.ref_number ILIKE $${pIdx+3})`);
    params.push(like, like, like, like);
  }

  const applications = await sql(
    `SELECT a.*, CONCAT(a.first_name,' ',a.last_name) AS full_name, j.title AS job_title, j.location AS job_location
     FROM impact_applications a JOIN impact_jobs j ON a.job_id=j.id
     WHERE ${conditions.join(' AND ')} ORDER BY a.created_at DESC`,
    params
  );

  return NextResponse.json({ applications });
}
