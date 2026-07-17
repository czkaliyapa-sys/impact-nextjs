import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import sql from '@/lib/db';
import AdminClient from './AdminClient';

export default async function AdminPage({
  searchParams,
}: {
  searchParams: { view?: string; edit_id?: string; app_id?: string; add?: string; status?: string; q?: string; job_id?: string };
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user || (session.user as any).role !== 'admin') redirect('/portal');

  const adminName = session.user.name ?? 'Admin';
  const adminRole = 'Administrator';

  const view = searchParams.view ?? 'dashboard';

  // Sidebar counts (always needed)
  const [activeJobsCount] = await sql(`SELECT COUNT(*) AS cnt FROM impact_jobs WHERE status='active'`);
  const [newAppsCount] = await sql(`SELECT COUNT(*) AS cnt FROM impact_applications WHERE status='new'`);

  // Dashboard data
  let stats: any = {};
  let recentApps: any[] = [];
  let catStats: any[] = [];

  if (view === 'dashboard') {
    const [s1] = await sql(`SELECT COUNT(*) AS cnt FROM impact_jobs WHERE status='active'`);
    const [s2] = await sql(`SELECT COUNT(*) AS cnt FROM impact_applications WHERE created_at >= NOW() - INTERVAL '7 days'`);
    const [s3] = await sql(`SELECT COUNT(*) AS cnt FROM impact_applications WHERE status='new'`);
    const [s4] = await sql(`SELECT COUNT(*) AS cnt FROM impact_applications WHERE status='hired' AND DATE_TRUNC('month', created_at)=DATE_TRUNC('month', NOW())`);
    stats = { active_jobs: Number(s1.cnt), total_apps: Number(s2.cnt), pending: Number(s3.cnt), hired_month: Number(s4.cnt) };
    recentApps = await sql(`
      SELECT a.*, CONCAT(a.first_name,' ',a.last_name) AS full_name, j.title AS job_title
      FROM impact_applications a JOIN impact_jobs j ON a.job_id=j.id
      ORDER BY a.created_at DESC LIMIT 8
    `);
    catStats = await sql(`
      SELECT j.category, COUNT(*) AS cnt FROM impact_applications a
      JOIN impact_jobs j ON a.job_id=j.id GROUP BY j.category ORDER BY cnt DESC
    `);
  }

  // Jobs data
  let jobsList: any[] = [];
  let editJob: any = null;

  if (view === 'jobs') {
    jobsList = await sql(`
      SELECT j.*, (SELECT COUNT(*) FROM impact_applications WHERE job_id=j.id) AS app_count
      FROM impact_jobs j ORDER BY j.created_at DESC
    `);
    if (searchParams.edit_id) {
      const rows = await sql(`SELECT * FROM impact_jobs WHERE id=$1`, [searchParams.edit_id]);
      editJob = rows[0] ?? null;
    }
  }

  // Applications data
  let applicationsList: any[] = [];
  let selectedApp: any = null;
  let appCounts: Record<string, number> = {};
  let jobsForFilter: any[] = [];

  if (view === 'applications') {
    const filterStatus = searchParams.status ?? 'all';
    const filterJob = searchParams.job_id ? parseInt(searchParams.job_id, 10) : 0;
    const search = (searchParams.q ?? '').trim();

    const conditions: string[] = ['1=1'];
    const params: (string | number)[] = [];
    let pIdx = 1;

    if (filterStatus !== 'all') { conditions.push(`a.status=$${pIdx++}`); params.push(filterStatus); }
    if (filterJob) { conditions.push(`a.job_id=$${pIdx++}`); params.push(filterJob); }
    if (search) {
      conditions.push(`(a.first_name ILIKE $${pIdx} OR a.last_name ILIKE $${pIdx+1} OR a.email ILIKE $${pIdx+2} OR a.ref_number ILIKE $${pIdx+3})`);
      const like = `%${search}%`;
      params.push(like, like, like, like);
    }

    applicationsList = await sql(
      `SELECT a.*, CONCAT(a.first_name,' ',a.last_name) AS full_name, j.title AS job_title, j.location AS job_location
       FROM impact_applications a JOIN impact_jobs j ON a.job_id=j.id
       WHERE ${conditions.join(' AND ')} ORDER BY a.created_at DESC`,
      params
    );

    const cs = await sql(`SELECT status, COUNT(*) AS cnt FROM impact_applications GROUP BY status`);
    cs.forEach((r: any) => { appCounts[r.status] = Number(r.cnt); });
    appCounts['all'] = Object.values(appCounts).reduce((s, v) => s + v, 0);

    if (searchParams.app_id) {
      const rows = await sql(
        `SELECT a.*, CONCAT(a.first_name,' ',a.last_name) AS full_name, j.title AS job_title, j.location AS job_location
         FROM impact_applications a JOIN impact_jobs j ON a.job_id=j.id WHERE a.id=$1`,
        [searchParams.app_id]
      );
      selectedApp = rows[0] ?? null;
    }

    jobsForFilter = await sql(`SELECT id, title FROM impact_jobs ORDER BY title`);
  }

  return (
    <AdminClient
      adminName={adminName}
      adminRole={adminRole}
      view={view}
      searchParams={searchParams}
      activeJobsCount={Number(activeJobsCount.cnt)}
      newAppsCount={Number(newAppsCount.cnt)}
      stats={stats}
      recentApps={recentApps}
      catStats={catStats}
      jobsList={jobsList}
      editJob={editJob}
      applicationsList={applicationsList}
      selectedApp={selectedApp}
      appCounts={appCounts}
      jobsForFilter={jobsForFilter}
    />
  );
}
