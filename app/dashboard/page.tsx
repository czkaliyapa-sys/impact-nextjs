import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import sql from '@/lib/db';
import Link from 'next/link';
import SignOutButton from './SignOutButton';

function fmtDate(d: string): string {
  return new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

function statusBadge(status: string): { label: string; bg: string; color: string } {
  const map: Record<string, { label: string; bg: string; color: string }> = {
    new:       { label: 'New',          bg: '#dbeafe', color: '#1d4ed8' },
    review:    { label: 'Under Review', bg: '#fef3c7', color: '#b45309' },
    interview: { label: 'Interview',    bg: '#ede9fe', color: '#6d28d9' },
    offered:   { label: 'Offered',      bg: '#dcfce7', color: '#166534' },
    hired:     { label: 'Hired',        bg: '#064e3b', color: '#fff' },
    rejected:  { label: 'Rejected',     bg: '#fee2e2', color: '#991b1b' },
  };
  return map[status] ?? { label: status.charAt(0).toUpperCase() + status.slice(1), bg: '#f3f4f6', color: '#6b7280' };
}

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect('/portal');

  const email = session.user.email!;
  const name = session.user.name ?? email;
  const firstName = name.split(' ')[0];

  const applications = await sql(`
    SELECT a.*, j.title AS job_title, j.location AS job_location, j.type AS job_type
    FROM impact_applications a
    JOIN impact_jobs j ON a.job_id = j.id
    WHERE a.email = $1
    ORDER BY a.created_at DESC
  `, [email]);

  const total = applications.length;
  const pending = applications.filter((a: any) => ['new', 'review'].includes(a.status)).length;
  const interviews = applications.filter((a: any) => a.status === 'interview').length;
  const hired = applications.filter((a: any) => a.status === 'hired').length;

  const featuredJobs = await sql(`
    SELECT * FROM impact_jobs WHERE status='active' ORDER BY is_featured DESC, created_at DESC LIMIT 4
  `);

  return (
    <>
      <style>{`
        :root{--primary:#65B268;--primary-dark:#4a9a4d;--primary-light:#e8f5e8;--border:#e5e7eb;--muted:#f4f6f8;--muted-fg:#6b7280;--card:#fff;--radius:10px}
        *{box-sizing:border-box;margin:0;padding:0}
        body{font-family:'Inter',-apple-system,sans-serif;background:#f0f2f5;color:#1a1a1a;line-height:1.5}
        .dash-wrap{min-height:100vh;background:#f0f2f5}
        .dash-header{background:#111827;padding:0 1.75rem;height:3.75rem;display:flex;align-items:center;justify-content:space-between;position:sticky;top:0;z-index:50}
        .dash-header-left{display:flex;align-items:center;gap:1rem}
        .brand{font-size:.9375rem;font-weight:700;color:#65B268;letter-spacing:.02em}
        .dash-header-right{display:flex;align-items:center;gap:.75rem}
        .user-pill{display:flex;align-items:center;gap:.5rem;padding:.35rem .75rem;border-radius:100px;background:rgba(255,255,255,.07);color:rgba(255,255,255,.8);font-size:.8125rem}
        .user-av{width:1.75rem;height:1.75rem;background:#65B268;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:.7rem;font-weight:700;color:#0d1f0d;flex-shrink:0}
        .hbtn{display:inline-flex;align-items:center;gap:.375rem;padding:.4rem .875rem;border-radius:8px;font-size:.8125rem;font-weight:500;border:1px solid rgba(255,255,255,.15);color:rgba(255,255,255,.7);transition:all .2s;background:none;cursor:pointer;font-family:inherit;text-decoration:none}
        .hbtn:hover{border-color:rgba(255,255,255,.4);color:#fff}
        .hbtn.primary{background:#65B268;border-color:#65B268;color:#0d1f0d;font-weight:600}
        .hbtn.primary:hover{background:#4a9a4d;border-color:#4a9a4d;color:#fff}
        .content{max-width:72rem;margin:0 auto;padding:2rem 1.5rem}
        .greeting{margin-bottom:2rem}
        .greeting h1{font-size:1.5rem;font-weight:700;margin-bottom:.25rem}
        .greeting p{color:var(--muted-fg);font-size:.9375rem}
        .stats{display:grid;grid-template-columns:repeat(4,1fr);gap:1rem;margin-bottom:2rem}
        .stat{background:var(--card);border:1px solid var(--border);border-radius:var(--radius);padding:1.25rem 1.5rem;display:flex;align-items:center;gap:1rem}
        .stat-icon{width:2.5rem;height:2.5rem;border-radius:8px;display:flex;align-items:center;justify-content:center;flex-shrink:0}
        .stat-val{font-size:1.625rem;font-weight:700;line-height:1}
        .stat-label{font-size:.8125rem;color:var(--muted-fg);margin-top:.2rem}
        .panel{background:var(--card);border:1px solid var(--border);border-radius:var(--radius);overflow:hidden;margin-bottom:1.5rem}
        .panel-head{display:flex;align-items:center;justify-content:space-between;padding:1rem 1.25rem;border-bottom:1px solid var(--border)}
        .panel-title{font-size:.9375rem;font-weight:600}
        .panel-link{font-size:.8125rem;color:var(--primary);font-weight:500;text-decoration:none}
        .panel-link:hover{text-decoration:underline}
        .tbl{width:100%;border-collapse:collapse}
        .tbl th{padding:.625rem 1rem;text-align:left;font-size:.75rem;font-weight:600;color:var(--muted-fg);text-transform:uppercase;letter-spacing:.04em;background:var(--muted);border-bottom:1px solid var(--border)}
        .tbl td{padding:.875rem 1rem;font-size:.875rem;border-bottom:1px solid var(--border);vertical-align:middle}
        .tbl tbody tr:last-child td{border-bottom:none}
        .tbl tbody tr:hover td{background:var(--muted)}
        .empty-state{text-align:center;padding:3rem 1rem;color:var(--muted-fg)}
        .empty-state svg{margin-bottom:.75rem;opacity:.35;display:block;margin-left:auto;margin-right:auto}
        .empty-state h3{font-size:1rem;color:#1a1a1a;margin-bottom:.375rem}
        .job-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:1rem;padding:1.25rem}
        .job-card{border:1px solid var(--border);border-radius:8px;padding:1rem;transition:box-shadow .2s}
        .job-card:hover{box-shadow:0 4px 16px rgba(0,0,0,.07)}
        .job-card-title{font-weight:600;font-size:.9375rem;color:#1a1a1a;margin-bottom:.25rem;display:block;text-decoration:none}
        .job-card-title:hover{color:var(--primary)}
        .job-meta{font-size:.8125rem;color:var(--muted-fg);display:flex;gap:.75rem;flex-wrap:wrap;margin-bottom:.75rem}
        .job-salary{font-size:.8125rem;font-weight:600;color:var(--primary);margin-bottom:.75rem}
        .job-actions{display:flex;gap:.5rem}
        .btn-sm{display:inline-flex;align-items:center;gap:.3rem;padding:.35rem .875rem;border-radius:6px;font-size:.8125rem;font-weight:500;cursor:pointer;border:1.5px solid var(--border);background:var(--card);color:#1a1a1a;transition:all .2s;font-family:inherit;text-decoration:none}
        .btn-sm:hover{border-color:var(--primary);color:var(--primary)}
        .btn-sm.primary{background:var(--primary);border-color:var(--primary);color:#0d1f0d;font-weight:600}
        .btn-sm.primary:hover{background:var(--primary-dark);color:#fff}
        .ref{font-size:.75rem;color:var(--muted-fg);font-family:monospace}
        .status-pill{display:inline-flex;align-items:center;padding:.2rem .7rem;border-radius:100px;font-size:.75rem;font-weight:600}
        @media(max-width:700px){.stats{grid-template-columns:repeat(2,1fr)}.job-grid{grid-template-columns:1fr}}
        @media(max-width:480px){.stats{grid-template-columns:1fr}}
      `}</style>

      <div className="dash-wrap">
        <header className="dash-header">
          <div className="dash-header-left">
            <Link href="/" title="Back to site">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#65B268" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
            </Link>
            <span className="brand">Impact Healthcare</span>
          </div>
          <div className="dash-header-right">
            <div className="user-pill">
              <div className="user-av">{firstName.charAt(0).toUpperCase()}</div>
              {firstName}
            </div>
            <Link href="/jobs" className="hbtn">Browse Jobs</Link>
            <SignOutButton />
          </div>
        </header>

        <div className="content">
          <div className="greeting">
            <h1>Welcome back, {firstName}</h1>
            <p>Track your applications and discover new opportunities at Impact Healthcare.</p>
          </div>

          {/* Stats */}
          <div className="stats">
            <div className="stat">
              <div className="stat-icon" style={{ background: '#eff6ff', color: '#3b82f6' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
              </div>
              <div><div className="stat-val">{total}</div><div className="stat-label">Total Applications</div></div>
            </div>
            <div className="stat">
              <div className="stat-icon" style={{ background: '#fffbeb', color: '#d97706' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              </div>
              <div><div className="stat-val">{pending}</div><div className="stat-label">In Progress</div></div>
            </div>
            <div className="stat">
              <div className="stat-icon" style={{ background: '#f5f3ff', color: '#7c3aed' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="4" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
              </div>
              <div><div className="stat-val">{interviews}</div><div className="stat-label">Interviews</div></div>
            </div>
            <div className="stat">
              <div className="stat-icon" style={{ background: '#dcfce7', color: '#166534' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 11 3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
              </div>
              <div><div className="stat-val">{hired}</div><div className="stat-label">Placed</div></div>
            </div>
          </div>

          {/* My Applications */}
          <div className="panel">
            <div className="panel-head">
              <span className="panel-title">My Applications ({total})</span>
              <Link href="/jobs" className="panel-link">+ Find new roles</Link>
            </div>
            {applications.length === 0 ? (
              <div className="empty-state">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                <h3>No applications yet</h3>
                <p style={{ fontSize: '.875rem' }}>Browse our open roles and apply — it only takes a few minutes.</p>
                <Link href="/jobs" style={{ display: 'inline-flex', alignItems: 'center', gap: '.375rem', marginTop: '1rem', padding: '.6rem 1.25rem', background: '#65B268', color: '#0d1f0d', borderRadius: '8px', fontWeight: 600, fontSize: '.875rem', textDecoration: 'none' }}>Browse Jobs</Link>
              </div>
            ) : (
              <table className="tbl">
                <thead>
                  <tr><th>Role</th><th>Location</th><th>Applied</th><th>Ref</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {applications.map((a: any) => {
                    const badge = statusBadge(a.status);
                    return (
                      <tr key={a.id}>
                        <td style={{ fontWeight: 600 }}>{a.job_title}</td>
                        <td style={{ color: '#6b7280' }}>{a.job_location}</td>
                        <td style={{ color: '#6b7280' }}>{fmtDate(a.created_at)}</td>
                        <td><span className="ref">{a.ref_number}</span></td>
                        <td>
                          <span className="status-pill" style={{ background: badge.bg, color: badge.color }}>{badge.label}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

          {/* Open Roles */}
          <div className="panel">
            <div className="panel-head">
              <span className="panel-title">Open Roles You Might Like</span>
              <Link href="/jobs" className="panel-link">View all jobs →</Link>
            </div>
            {featuredJobs.length === 0 ? (
              <div className="empty-state"><p>No open roles right now — check back soon.</p></div>
            ) : (
              <div className="job-grid">
                {featuredJobs.map((j: any) => (
                  <div key={j.id} className="job-card">
                    <Link href={`/jobs/${j.id}`} className="job-card-title">{j.title}</Link>
                    <div className="job-meta">
                      <span>{j.location}</span>
                      <span>{j.type}</span>
                    </div>
                    <div className="job-salary">{j.salary}</div>
                    <div className="job-actions">
                      <Link href={`/jobs/${j.id}`} className="btn-sm">View</Link>
                      <Link href={`/jobs/${j.id}/apply`} className="btn-sm primary">Apply Now</Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
