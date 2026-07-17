'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { signOut } from 'next-auth/react';

function fmtDate(d: string | null): string {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

const AVATAR_COLORS = ['#65B268','#3b82f6','#f59e0b','#8b5cf6','#ef4444','#06b6d4','#d946ef','#84cc16'];
function avatarColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) | 0;
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, [string, string]> = {
    active:    ['Active',       'badge-active'],
    draft:     ['Draft',        'badge-draft'],
    closed:    ['Closed',       'badge-closed'],
    new:       ['New',          'badge-new'],
    review:    ['Under Review', 'badge-review'],
    interview: ['Interview',    'badge-interview'],
    offered:   ['Offered',      'badge-offered'],
    hired:     ['Hired',        'badge-hired'],
    rejected:  ['Rejected',     'badge-rejected'],
  };
  const [label, cls] = map[status] ?? [status.charAt(0).toUpperCase() + status.slice(1), 'badge-draft'];
  return <span className={`status-badge ${cls}`}>{label}</span>;
}

interface Props {
  adminName: string; adminRole: string; view: string;
  searchParams: Record<string, string | undefined>;
  activeJobsCount: number; newAppsCount: number;
  stats: any; recentApps: any[]; catStats: any[];
  jobsList: any[]; editJob: any | null;
  applicationsList: any[]; selectedApp: any | null;
  appCounts: Record<string, number>; jobsForFilter: any[];
}

const CATEGORIES = ['Care Worker','Senior Care','Nursing','Support Worker','Management','Live-In Care','Specialist Care'];
const REGIONS = ['London','West Midlands','North West','Yorkshire','South West','Scotland','Nationwide','East Midlands','South East','East of England','Wales','North East'];

const emptyJobForm = {
  title:'', category:'Care Worker', location:'', region:'East Midlands', type:'Full Time',
  salary:'', pay_min:'', pay_max:'', hours:'', description:'', full_description:'',
  requirements:'', benefits:'', tags:'', is_featured:false, is_urgent:false,
  driver_preferred:false, status:'draft', dbs_required:'Enhanced DBS required',
  closing_date:'', start_date:'ASAP',
};

export default function AdminClient(props: Props) {
  const { adminName, adminRole, view, searchParams, activeJobsCount, newAppsCount,
    stats, recentApps, catStats, jobsList, editJob, applicationsList, selectedApp,
    appCounts, jobsForFilter } = props;

  const router = useRouter();
  const [flash, setFlash] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);
  const [jobForm, setJobForm] = useState(editJob ? {
    title: editJob.title, category: editJob.category, location: editJob.location,
    region: editJob.region, type: editJob.type, salary: editJob.salary,
    pay_min: editJob.pay_min ?? '', pay_max: editJob.pay_max ?? '', hours: editJob.hours ?? '',
    description: editJob.description, full_description: editJob.full_description ?? '',
    requirements: editJob.requirements ?? '', benefits: editJob.benefits ?? '',
    tags: editJob.tags ?? '', is_featured: !!editJob.is_featured, is_urgent: !!editJob.is_urgent,
    driver_preferred: !!editJob.driver_preferred, status: editJob.status,
    dbs_required: editJob.dbs_required ?? 'Enhanced DBS required',
    closing_date: editJob.closing_date ? String(editJob.closing_date).slice(0,10) : '',
    start_date: editJob.start_date ?? 'ASAP',
  } : emptyJobForm);

  const [appStatusForm, setAppStatusForm] = useState<Record<number, string>>({});
  const [appNotesForm, setAppNotesForm] = useState<Record<number, string>>({});
  const [jobSearch, setJobSearch] = useState('');
  const [saving, setSaving] = useState(false);

  const showForm = searchParams.add === '1' || !!searchParams.edit_id;

  async function mutate(url: string, method: string, body: any) {
    setSaving(true);
    try {
      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const data = await res.json();
      if (data.error) { setFlash({ msg: data.error, type: 'error' }); }
      else { setFlash({ msg: data.message ?? 'Done.', type: 'success' }); router.refresh(); }
    } catch { setFlash({ msg: 'Network error.', type: 'error' }); }
    finally { setSaving(false); }
  }

  async function handleJobSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!jobForm.title) { setFlash({ msg: 'Job title is required.', type: 'error' }); return; }
    if (editJob) {
      await mutate(`/api/admin/jobs/${editJob.id}`, 'PUT', jobForm);
      router.push('/admin?view=jobs');
    } else {
      await mutate('/api/admin/jobs', 'POST', jobForm);
      router.push('/admin?view=jobs');
    }
  }

  async function deleteJob(id: number) {
    if (!confirm('Delete this job and all its applications?')) return;
    await mutate(`/api/admin/jobs/${id}`, 'DELETE', {});
    router.refresh();
  }

  async function toggleJob(id: number, currentStatus: string) {
    const newStatus = currentStatus === 'active' ? 'closed' : 'active';
    await mutate(`/api/admin/jobs/${id}`, 'PUT', { status: newStatus, _toggle: true });
    router.refresh();
  }

  async function saveAppStatus(id: number) {
    const status = appStatusForm[id];
    if (!status) return;
    await mutate(`/api/admin/applications/${id}`, 'PUT', { status });
    router.refresh();
  }

  async function saveAppNotes(id: number, notes: string) {
    await mutate(`/api/admin/applications/${id}`, 'PUT', { admin_notes: notes });
    router.refresh();
  }

  async function deleteApp(id: number) {
    if (!confirm('Permanently delete this application? This cannot be undone.')) return;
    await mutate(`/api/admin/applications/${id}`, 'DELETE', {});
    router.push('/admin?view=applications');
  }

  const filteredJobs = jobsList.filter(j =>
    !jobSearch || (j.title + j.location + j.type).toLowerCase().includes(jobSearch.toLowerCase())
  );

  const topbarTitle = view === 'jobs' ? 'Job Listings'
    : view === 'applications' ? (selectedApp ? 'Application Detail' : 'Applications')
    : view === 'settings' ? 'Settings' : 'Dashboard';

  return (
    <>
      <style>{adminStyles}</style>
      <div className="wrap">
        {/* Sidebar */}
        <aside className="sidebar">
          <div className="sb-brand">
            <Link href="/" target="_blank" style={{ display: 'flex', alignItems: 'center', gap: '.625rem' }}>
              <div className="sb-icon">IH</div>
              <div className="sb-text">
                <strong>Impact Healthcare</strong>
                <span>Jobs Admin</span>
              </div>
            </Link>
          </div>
          <nav className="sb-nav">
            <div className="sb-label">Main</div>
            <Link href="/admin?view=dashboard" className={`nav-item${view === 'dashboard' ? ' active' : ''}`}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>
              Dashboard
            </Link>
            <Link href="/admin?view=jobs" className={`nav-item${view === 'jobs' ? ' active' : ''}`}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="14" x="2" y="7" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
              Job Listings
              <span className="nav-badge">{activeJobsCount}</span>
            </Link>
            <Link href="/admin?view=applications" className={`nav-item${view === 'applications' ? ' active' : ''}`}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
              Applications
              <span className="nav-badge">{newAppsCount}</span>
            </Link>
            <div className="sb-label" style={{ marginTop: '.75rem' }}>Settings</div>
            <Link href="/admin?view=settings" className={`nav-item${view === 'settings' ? ' active' : ''}`}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.07 4.93A10 10 0 0 0 4.93 19.07M4.93 4.93A10 10 0 0 1 19.07 19.07"/></svg>
              Settings
            </Link>
            <Link href="/jobs" className="nav-item" target="_blank">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
              View Live Jobs
            </Link>
          </nav>
          <div className="sb-footer">
            <div className="sb-user">
              <div className="user-av">{adminName.slice(0, 2).toUpperCase()}</div>
              <div className="user-info"><strong>{adminName}</strong><span>{adminRole}</span></div>
            </div>
            <button className="signout-btn" onClick={() => signOut({ callbackUrl: '/portal' })}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
              Sign Out
            </button>
          </div>
        </aside>

        {/* Main */}
        <main className="main">
          <div className="topbar">
            <h1 className="topbar-title">{topbarTitle}</h1>
            <div className="topbar-right">
              <Link href="/admin?view=jobs&add=1" className="tbtn primary">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                Add New Job
              </Link>
            </div>
          </div>

          <div className="content">
            {flash && (
              <div className={`flash ${flash.type}`}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  {flash.type === 'error'
                    ? <><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></>
                    : <><path d="m9 11 3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></>}
                </svg>
                {flash.msg}
                <button onClick={() => setFlash(null)} style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', padding: 0 }}>✕</button>
              </div>
            )}

            {/* DASHBOARD */}
            {view === 'dashboard' && (
              <>
                <div className="stat-grid">
                  {[
                    { label: 'Active Job Listings', val: stats.active_jobs, sub: 'Live positions', icon: 'ic-green', svg: <><rect width="20" height="14" x="2" y="7" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></> },
                    { label: 'Applications This Week', val: stats.total_apps, sub: 'Received this week', icon: 'ic-blue', svg: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></> },
                    { label: 'Pending Review', val: stats.pending, sub: 'New applications', icon: 'ic-amber', svg: <><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></> },
                    { label: 'Hired This Month', val: stats.hired_month, sub: 'Placed this month', icon: 'ic-purple', svg: <path d="m9 11 3 3L22 4"/> },
                  ].map((s, i) => (
                    <div key={i} className="stat-card">
                      <div className="stat-head">
                        <span className="stat-label">{s.label}</span>
                        <div className={`stat-icon ${s.icon}`}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{s.svg}</svg></div>
                      </div>
                      <div className="stat-val">{s.val ?? 0}</div>
                      <div className="stat-sub">{s.sub}</div>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                  <div className="panel">
                    <div className="panel-head">
                      <span className="panel-title">Recent Applications</span>
                      <Link href="/admin?view=applications" className="tbtn">View All</Link>
                    </div>
                    <table className="tbl">
                      <thead><tr><th>Applicant</th><th>Role</th><th>Status</th><th></th></tr></thead>
                      <tbody>
                        {recentApps.length === 0 && <tr><td colSpan={4} style={{ textAlign: 'center', color: '#6b7280', padding: '2rem' }}>No applications yet.</td></tr>}
                        {recentApps.map((app: any) => (
                          <tr key={app.id}>
                            <td>
                              <div className="app-cell">
                                <div className="app-av" style={{ background: avatarColor(app.full_name) }}>{app.first_name[0]}{app.last_name[0]}</div>
                                <div className="app-name">{app.full_name}</div>
                              </div>
                            </td>
                            <td style={{ fontSize: '.8125rem' }}>{app.job_title}</td>
                            <td><StatusBadge status={app.status} /></td>
                            <td><Link href={`/admin?view=applications&app_id=${app.id}`} className="act-btn" title="View"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg></Link></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="panel">
                    <div className="panel-head"><span className="panel-title">Applications by Category</span></div>
                    <div className="chart-wrap">
                      {catStats.length === 0 && <p style={{ color: '#6b7280', fontSize: '.875rem', textAlign: 'center', padding: '2rem 0' }}>No data yet.</p>}
                      {(() => {
                        const maxCnt = catStats.length ? Math.max(...catStats.map((r: any) => Number(r.cnt))) : 1;
                        const colors = ['#65B268','#3b82f6','#f59e0b','#8b5cf6','#ef4444','#06b6d4','#d946ef'];
                        return catStats.map((row: any, i: number) => {
                          const pct = maxCnt ? Math.round(Number(row.cnt) / maxCnt * 100) : 0;
                          return (
                            <div key={row.category} className="bar-row">
                              <span className="bar-label">{row.category}</span>
                              <div className="bar-track"><div className="bar-fill" style={{ width: `${pct}%`, background: colors[i % colors.length] }} /></div>
                              <span className="bar-count">{row.cnt}</span>
                            </div>
                          );
                        });
                      })()}
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* JOBS VIEW */}
            {view === 'jobs' && (
              <>
                {showForm ? (
                  <div className="panel">
                    <div className="panel-head">
                      <span className="panel-title">{editJob ? `Edit Job: ${editJob.title}` : 'Add New Job Listing'}</span>
                      <Link href="/admin?view=jobs" className="tbtn">Cancel</Link>
                    </div>
                    <div style={{ padding: '1.5rem' }}>
                      <form onSubmit={handleJobSubmit} noValidate>
                        <div className="form-grid">
                          <div className="fg"><label>Job Title *</label><input type="text" value={jobForm.title} onChange={e => setJobForm(p => ({ ...p, title: e.target.value }))} placeholder="e.g. Care Worker" required /></div>
                          <div className="fg"><label>Category *</label><select value={jobForm.category} onChange={e => setJobForm(p => ({ ...p, category: e.target.value }))}>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select></div>
                        </div>
                        <div className="form-grid">
                          <div className="fg"><label>Location *</label><input type="text" value={jobForm.location} onChange={e => setJobForm(p => ({ ...p, location: e.target.value }))} placeholder="e.g. Birmingham, West Midlands" required /></div>
                          <div className="fg"><label>Region *</label><select value={jobForm.region} onChange={e => setJobForm(p => ({ ...p, region: e.target.value }))}>{REGIONS.map(r => <option key={r}>{r}</option>)}</select></div>
                        </div>
                        <div className="form-grid three">
                          <div className="fg"><label>Contract Type</label><select value={jobForm.type} onChange={e => setJobForm(p => ({ ...p, type: e.target.value }))}>{['Full Time','Part Time','Bank / Relief'].map(t => <option key={t}>{t}</option>)}</select></div>
                          <div className="fg"><label>Salary Display *</label><input type="text" value={jobForm.salary} onChange={e => setJobForm(p => ({ ...p, salary: e.target.value }))} placeholder="£11.50 – £13.00 per hour" required /></div>
                          <div className="fg"><label>Hours</label><input type="text" value={jobForm.hours} onChange={e => setJobForm(p => ({ ...p, hours: e.target.value }))} placeholder="37.5 hours per week" /></div>
                        </div>
                        <div className="form-grid three">
                          <div className="fg"><label>Min Pay Rate (£)</label><input type="number" step="0.01" value={jobForm.pay_min} onChange={e => setJobForm(p => ({ ...p, pay_min: e.target.value }))} placeholder="11.50" /><span className="hint">For filtering</span></div>
                          <div className="fg"><label>Max Pay Rate (£)</label><input type="number" step="0.01" value={jobForm.pay_max} onChange={e => setJobForm(p => ({ ...p, pay_max: e.target.value }))} placeholder="13.00" /></div>
                          <div className="fg"><label>Status</label><select value={jobForm.status} onChange={e => setJobForm(p => ({ ...p, status: e.target.value }))}>{['active','draft','closed'].map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase()+s.slice(1)}</option>)}</select></div>
                        </div>
                        <div className="form-grid">
                          <div className="fg"><label>Closing Date</label><input type="date" value={jobForm.closing_date} onChange={e => setJobForm(p => ({ ...p, closing_date: e.target.value }))} /></div>
                          <div className="fg"><label>Start Date</label><input type="text" value={jobForm.start_date} onChange={e => setJobForm(p => ({ ...p, start_date: e.target.value }))} placeholder="ASAP" /></div>
                        </div>
                        <div className="form-grid">
                          <div className="fg"><label>DBS Requirement</label><input type="text" value={jobForm.dbs_required} onChange={e => setJobForm(p => ({ ...p, dbs_required: e.target.value }))} /></div>
                          <div className="fg"><label>Tags (comma-separated)</label><input type="text" value={jobForm.tags} onChange={e => setJobForm(p => ({ ...p, tags: e.target.value }))} placeholder="Home Care, DBS Required" /></div>
                        </div>
                        <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '1.25rem' }}>
                          <label className="check-row"><input type="checkbox" checked={jobForm.is_featured} onChange={e => setJobForm(p => ({ ...p, is_featured: e.target.checked }))} /> Featured listing</label>
                          <label className="check-row"><input type="checkbox" checked={jobForm.is_urgent} onChange={e => setJobForm(p => ({ ...p, is_urgent: e.target.checked }))} /> Mark as Urgent</label>
                          <label className="check-row"><input type="checkbox" checked={jobForm.driver_preferred} onChange={e => setJobForm(p => ({ ...p, driver_preferred: e.target.checked }))} /> Driver Preferred</label>
                        </div>
                        <div className="form-grid full" style={{ marginBottom: '1rem' }}>
                          <div className="fg"><label>Card Preview Description * <span className="hint">(2–3 sentences)</span></label><textarea rows={3} value={jobForm.description} onChange={e => setJobForm(p => ({ ...p, description: e.target.value }))} required /></div>
                        </div>
                        <div className="form-grid full" style={{ marginBottom: '1rem' }}>
                          <div className="fg"><label>Full Job Description</label><textarea rows={6} value={jobForm.full_description} onChange={e => setJobForm(p => ({ ...p, full_description: e.target.value }))} /></div>
                        </div>
                        <div className="form-grid">
                          <div className="fg"><label>Requirements <span className="hint">(one per line)</span></label><textarea rows={6} value={jobForm.requirements} onChange={e => setJobForm(p => ({ ...p, requirements: e.target.value }))} /></div>
                          <div className="fg"><label>Benefits <span className="hint">(one per line)</span></label><textarea rows={6} value={jobForm.benefits} onChange={e => setJobForm(p => ({ ...p, benefits: e.target.value }))} /></div>
                        </div>
                        <div style={{ display: 'flex', gap: '.75rem', paddingTop: '.5rem' }}>
                          <button type="submit" className="tbtn primary" disabled={saving}>{saving ? 'Saving…' : editJob ? 'Save Changes' : 'Publish Job'}</button>
                          {!editJob && <button type="button" className="tbtn" onClick={() => { setJobForm(p => ({ ...p, status: 'draft' })); }}>Save as Draft</button>}
                        </div>
                      </form>
                    </div>
                  </div>
                ) : (
                  <div className="panel">
                    <div className="panel-head">
                      <span className="panel-title">All Job Listings ({jobsList.length})</span>
                      <Link href="/admin?view=jobs&add=1" className="tbtn primary">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                        Add Job
                      </Link>
                    </div>
                    <div className="tbl-ctrl">
                      <div className="search-box">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
                        <input type="text" placeholder="Filter by title or location…" value={jobSearch} onChange={e => setJobSearch(e.target.value)} />
                      </div>
                    </div>
                    <table className="tbl">
                      <thead><tr><th>Job Title</th><th>Location</th><th>Type</th><th>Salary</th><th>Apps</th><th>Status</th><th>Closes</th><th>Actions</th></tr></thead>
                      <tbody>
                        {filteredJobs.length === 0 && <tr><td colSpan={8} style={{ textAlign: 'center', color: '#6b7280', padding: '3rem' }}>No jobs yet. <Link href="/admin?view=jobs&add=1" style={{ color: '#65B268' }}>Add the first one.</Link></td></tr>}
                        {filteredJobs.map((j: any) => (
                          <tr key={j.id}>
                            <td style={{ fontWeight: 600 }}>
                              {j.title}
                              {j.is_featured && <span style={{ fontSize: '.7rem', background: '#65B268', color: '#0d1f0d', padding: '.1rem .4rem', borderRadius: '100px', fontWeight: 700, marginLeft: '.375rem' }}>Featured</span>}
                              {j.is_urgent && <span style={{ fontSize: '.7rem', background: '#fee2e2', color: '#991b1b', padding: '.1rem .4rem', borderRadius: '100px', fontWeight: 700, marginLeft: '.25rem' }}>Urgent</span>}
                            </td>
                            <td style={{ fontSize: '.8125rem' }}>{j.location}</td>
                            <td style={{ fontSize: '.8125rem' }}>{j.type}</td>
                            <td style={{ fontSize: '.8125rem', color: '#6b7280' }}>{j.salary}</td>
                            <td><strong style={{ color: '#65B268' }}>{j.app_count}</strong></td>
                            <td><StatusBadge status={j.status} /></td>
                            <td style={{ fontSize: '.8125rem', color: '#6b7280' }}>{j.closing_date ? fmtDate(j.closing_date) : '—'}</td>
                            <td>
                              <div className="act-btns">
                                <Link href={`/admin?view=jobs&edit_id=${j.id}`} className="act-btn" title="Edit">
                                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                                </Link>
                                <Link href={`/jobs/${j.id}`} className="act-btn" title="View live" target="_blank">
                                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                                </Link>
                                <button className="act-btn" title={j.status === 'active' ? 'Close job' : 'Reactivate'} onClick={() => toggleJob(j.id, j.status)}>
                                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    {j.status === 'active' ? <><path d="M18.36 6.64a9 9 0 1 1-12.73 0"/><line x1="12" y1="2" x2="12" y2="12"/></> : <path d="m9 11 3 3L22 4"/>}
                                  </svg>
                                </button>
                                <button className="act-btn danger" title="Delete" onClick={() => deleteJob(j.id)}>
                                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}

            {/* APPLICATIONS VIEW */}
            {view === 'applications' && (
              <>
                {selectedApp ? (
                  <>
                    <div style={{ marginBottom: '1rem' }}>
                      <Link href="/admin?view=applications" className="tbtn">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
                        Back to all applications
                      </Link>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '1.5rem', alignItems: 'start' }}>
                      <div className="panel">
                        <div className="app-detail">
                          <div className="app-detail-head">
                            <div className="app-detail-av" style={{ background: avatarColor(selectedApp.full_name) }}>
                              {selectedApp.first_name[0]}{selectedApp.last_name[0]}
                            </div>
                            <div className="app-detail-title">
                              <h2>{selectedApp.full_name}</h2>
                              <p>{selectedApp.job_title} &middot; {selectedApp.job_location}</p>
                              <p style={{ marginTop: '.375rem', fontSize: '.8125rem', color: '#6b7280' }}>
                                Ref: <strong>{selectedApp.ref_number}</strong> &middot; Applied {fmtDate(selectedApp.created_at)}
                              </p>
                            </div>
                            <StatusBadge status={selectedApp.status} />
                          </div>

                          <div className="section-h">Personal Information</div>
                          <div className="detail-grid">
                            <div className="df"><label>Email</label><p>{selectedApp.email}</p></div>
                            <div className="df"><label>Phone</label><p>{selectedApp.phone}</p></div>
                            <div className="df"><label>Postcode</label><p>{selectedApp.postcode}</p></div>
                            <div className="df"><label>Address</label><p>{selectedApp.address || '—'}</p></div>
                            <div className="df"><label>Right to Work</label><p>{selectedApp.right_to_work}</p></div>
                            <div className="df"><label>NI Number</label><p>{selectedApp.ni_number || '—'}</p></div>
                          </div>

                          <div className="section-h">Experience &amp; Availability</div>
                          <div className="detail-grid">
                            <div className="df"><label>Experience</label><p>{selectedApp.experience}</p></div>
                            <div className="df"><label>Current/Recent Role</label><p>{selectedApp.current_position || '—'}</p></div>
                            <div className="df"><label>Preferred Hours</label><p>{selectedApp.preferred_hours}</p></div>
                            <div className="df"><label>Driver</label><p>{selectedApp.driver}</p></div>
                          </div>

                          {selectedApp.availability && (
                            <>
                              <div className="section-h">Days Available</div>
                              <div style={{ marginBottom: '1rem' }}>
                                {selectedApp.availability.split(',').map((d: string) => <span key={d} className="pill-tag">{d.trim()}</span>)}
                              </div>
                            </>
                          )}

                          {selectedApp.compliance && (
                            <>
                              <div className="section-h">Compliance &amp; Certificates</div>
                              <div style={{ marginBottom: '1rem' }}>
                                {selectedApp.compliance.split(',').map((c: string) => <span key={c} className="pill-tag">{c.trim()}</span>)}
                              </div>
                            </>
                          )}

                          {selectedApp.cover_letter && (
                            <>
                              <div className="section-h">Cover Letter</div>
                              <div className="cover-box">{selectedApp.cover_letter}</div>
                            </>
                          )}

                          {selectedApp.cv_url && (
                            <>
                              <div className="section-h">CV / Document</div>
                              <a href={selectedApp.cv_url} className="cv-link" target="_blank" rel="noopener">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                                View CV
                              </a>
                            </>
                          )}
                        </div>
                      </div>

                      <div>
                        <div className="panel" style={{ marginBottom: '1rem' }}>
                          <div className="panel-head"><span className="panel-title">Update Status</span></div>
                          <div style={{ padding: '1.25rem' }}>
                            <div className="fg" style={{ marginBottom: '1rem' }}>
                              <label>Application Status</label>
                              <select
                                defaultValue={selectedApp.status}
                                onChange={e => setAppStatusForm(p => ({ ...p, [selectedApp.id]: e.target.value }))}
                              >
                                {[['new','New'],['review','Under Review'],['interview','Interview'],['offered','Offered'],['hired','Hired'],['rejected','Rejected']].map(([v,l]) => (
                                  <option key={v} value={v}>{l}</option>
                                ))}
                              </select>
                            </div>
                            <button className="tbtn primary" style={{ width: '100%', justifyContent: 'center' }} onClick={() => saveAppStatus(selectedApp.id)} disabled={saving}>
                              {saving ? 'Saving…' : 'Save Status'}
                            </button>
                          </div>
                        </div>

                        <div className="panel" style={{ marginBottom: '1rem' }}>
                          <div className="panel-head"><span className="panel-title">Admin Notes</span></div>
                          <div style={{ padding: '1.25rem' }}>
                            <div className="fg" style={{ marginBottom: '1rem' }}>
                              <textarea rows={5} placeholder="Internal notes visible only to admins…"
                                defaultValue={selectedApp.admin_notes ?? ''}
                                onChange={e => setAppNotesForm(p => ({ ...p, [selectedApp.id]: e.target.value }))}
                              />
                            </div>
                            <button className="tbtn" style={{ width: '100%', justifyContent: 'center' }} onClick={() => saveAppNotes(selectedApp.id, appNotesForm[selectedApp.id] ?? selectedApp.admin_notes ?? '')} disabled={saving}>
                              {saving ? 'Saving…' : 'Save Notes'}
                            </button>
                          </div>
                        </div>

                        <div className="panel">
                          <div className="panel-head"><span className="panel-title" style={{ color: '#dc2626' }}>Danger Zone</span></div>
                          <div style={{ padding: '1.25rem' }}>
                            <button className="tbtn danger" style={{ width: '100%', justifyContent: 'center' }} onClick={() => deleteApp(selectedApp.id)}>
                              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>
                              Delete Application
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="panel">
                    <div className="panel-head">
                      <span className="panel-title">All Applications ({appCounts['all'] ?? 0})</span>
                    </div>

                    <div className="tbl-ctrl">
                      <div className="search-box">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
                        <input type="text" placeholder="Search name, email, ref…" defaultValue={searchParams.q ?? ''} onChange={e => router.push(`/admin?view=applications&q=${encodeURIComponent(e.target.value)}`)} />
                      </div>
                      <select className="tbl-select" defaultValue={searchParams.job_id ?? ''} onChange={e => router.push(`/admin?view=applications&job_id=${e.target.value}`)}>
                        <option value="">All Roles</option>
                        {jobsForFilter.map((jf: any) => <option key={jf.id} value={jf.id}>{jf.title}</option>)}
                      </select>
                    </div>

                    <div style={{ padding: '.75rem 1.25rem', borderBottom: '1px solid #e5e7eb' }}>
                      <div className="tab-pills">
                        {[['all','All'],['new','New'],['review','Review'],['interview','Interview'],['offered','Offered'],['hired','Hired'],['rejected','Rejected']].map(([s, l]) => (
                          <Link key={s} href={`/admin?view=applications&status=${s}`} className={`tab-pill${(searchParams.status ?? 'all') === s ? ' active' : ''}`}>
                            {l} ({appCounts[s] ?? 0})
                          </Link>
                        ))}
                      </div>
                    </div>

                    <table className="tbl">
                      <thead><tr><th>Applicant</th><th>Role</th><th>Location</th><th>Applied</th><th>CV</th><th>Status</th><th>Actions</th></tr></thead>
                      <tbody>
                        {applicationsList.length === 0 && <tr><td colSpan={7} style={{ textAlign: 'center', color: '#6b7280', padding: '3rem' }}>No applications found.</td></tr>}
                        {applicationsList.map((a: any) => (
                          <tr key={a.id}>
                            <td>
                              <div className="app-cell">
                                <div className="app-av" style={{ background: avatarColor(a.full_name) }}>{a.first_name[0]}{a.last_name[0]}</div>
                                <div><div className="app-name">{a.full_name}</div><div className="app-email">{a.email}</div></div>
                              </div>
                            </td>
                            <td style={{ fontSize: '.8125rem' }}>{a.job_title}</td>
                            <td style={{ fontSize: '.8125rem', color: '#6b7280' }}>{a.job_location}</td>
                            <td style={{ fontSize: '.8125rem', color: '#6b7280' }}>{fmtDate(a.created_at)}</td>
                            <td>
                              {a.cv_url ? (
                                <a href={a.cv_url} target="_blank" rel="noopener" style={{ display: 'inline-flex', alignItems: 'center', gap: '.25rem', fontSize: '.8125rem', color: '#65B268' }}>
                                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                                  CV
                                </a>
                              ) : <span style={{ fontSize: '.8125rem', color: '#9ca3af' }}>—</span>}
                            </td>
                            <td><StatusBadge status={a.status} /></td>
                            <td>
                              <div className="act-btns">
                                <Link href={`/admin?view=applications&app_id=${a.id}`} className="act-btn" title="View">
                                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                                </Link>
                                <a href={`mailto:${a.email}`} className="act-btn" title="Email applicant">
                                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
                                </a>
                                <button className="act-btn danger" title="Delete" onClick={() => deleteApp(a.id)}>
                                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}

            {/* SETTINGS */}
            {view === 'settings' && (
              <div className="settings-card">
                <div className="panel-head"><span className="panel-title">Database Info</span></div>
                <div className="settings-body">
                  <div className="detail-grid" style={{ marginBottom: 0 }}>
                    <div className="df"><label>Provider</label><p>Neon (PostgreSQL)</p></div>
                    <div className="df"><label>Connection</label><p>DATABASE_URL env var</p></div>
                  </div>
                  <p style={{ marginTop: '1rem', fontSize: '.8125rem', color: '#6b7280' }}>Edit the <code>DATABASE_URL</code> environment variable to change the database connection.</p>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </>
  );
}

const adminStyles = `
  :root{--primary:#65B268;--primary-dark:#4a9a4d;--primary-light:#e8f5e8;--fg:#1a1a1a;--muted:#f4f6f8;--muted-fg:#6b7280;--border:#e5e7eb;--card:#fff;--radius:8px;--sidebar:240px}
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#f0f2f5;color:var(--fg);line-height:1.5;font-size:.9375rem}
  a{color:inherit;text-decoration:none}
  .wrap{display:flex;min-height:100vh}
  .sidebar{width:var(--sidebar);background:#111827;display:flex;flex-direction:column;position:fixed;top:0;left:0;bottom:0;z-index:100;overflow-y:auto}
  .main{margin-left:var(--sidebar);flex:1;display:flex;flex-direction:column}
  .sb-brand{padding:1.25rem;border-bottom:1px solid rgba(255,255,255,.08)}
  .sb-icon{width:2.25rem;height:2.25rem;background:var(--primary);border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:.7rem;font-weight:900;color:#0d1f0d}
  .sb-text strong{display:block;font-size:.875rem;font-weight:700;color:#fff}
  .sb-text span{font-size:.7rem;color:rgba(255,255,255,.4);text-transform:uppercase;letter-spacing:.06em}
  .sb-label{padding:1.25rem 1.25rem .375rem;font-size:.7rem;font-weight:600;color:rgba(255,255,255,.3);text-transform:uppercase;letter-spacing:.08em}
  .sb-nav{flex:1;padding:.5rem .75rem}
  .nav-item{display:flex;align-items:center;gap:.625rem;padding:.625rem .75rem;border-radius:var(--radius);color:rgba(255,255,255,.6);font-size:.875rem;font-weight:500;cursor:pointer;border:none;background:none;width:100%;text-align:left;transition:all .15s;margin-bottom:.125rem}
  .nav-item:hover{background:rgba(255,255,255,.07);color:#fff}
  .nav-item.active{background:rgba(101,178,104,.15);color:var(--primary)}
  .nav-badge{margin-left:auto;background:var(--primary);color:#0d1f0d;font-size:.7rem;font-weight:700;padding:.1rem .45rem;border-radius:100px}
  .sb-footer{padding:1rem .75rem;border-top:1px solid rgba(255,255,255,.08)}
  .sb-user{display:flex;align-items:center;gap:.625rem;padding:.5rem .75rem;margin-bottom:.25rem}
  .user-av{width:2rem;height:2rem;background:var(--primary);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:.75rem;font-weight:700;color:#0d1f0d}
  .user-info strong{display:block;font-size:.8125rem;font-weight:600;color:#fff}
  .user-info span{font-size:.75rem;color:rgba(255,255,255,.4)}
  .signout-btn{display:flex;align-items:center;gap:.5rem;padding:.5rem .75rem;color:rgba(255,255,255,.45);font-size:.8125rem;border-radius:var(--radius);transition:all .15s;background:none;border:none;cursor:pointer;font-family:inherit;width:100%}
  .signout-btn:hover{background:rgba(255,255,255,.07);color:#fff}
  .topbar{background:var(--card);border-bottom:1px solid var(--border);padding:0 1.75rem;height:3.75rem;display:flex;align-items:center;justify-content:space-between;position:sticky;top:0;z-index:10}
  .topbar-title{font-size:1.125rem;font-weight:600}
  .topbar-right{display:flex;align-items:center;gap:.75rem}
  .tbtn{display:inline-flex;align-items:center;gap:.4rem;padding:.4rem .875rem;border-radius:var(--radius);font-size:.8125rem;font-weight:500;cursor:pointer;border:1px solid var(--border);background:var(--card);color:var(--fg);transition:all .15s;font-family:inherit;text-decoration:none}
  .tbtn:hover{border-color:var(--primary);color:var(--primary)}
  .tbtn.primary{background:var(--primary);border-color:var(--primary);color:#0d1f0d;font-weight:600}
  .tbtn.primary:hover{background:var(--primary-dark);border-color:var(--primary-dark);color:#fff}
  .tbtn:disabled{opacity:.6;cursor:not-allowed}
  .tbtn.danger{border-color:#fca5a5;color:#dc2626}
  .tbtn.danger:hover{background:#fee2e2}
  .content{padding:1.75rem;flex:1}
  .flash{display:flex;align-items:center;gap:.625rem;padding:.875rem 1.125rem;border-radius:var(--radius);margin-bottom:1.5rem;font-size:.875rem;font-weight:500}
  .flash.success{background:#dcfce7;border:1px solid #86efac;color:#166534}
  .flash.error{background:#fee2e2;border:1px solid #fca5a5;color:#991b1b}
  .stat-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:1.25rem;margin-bottom:1.75rem}
  .stat-card{background:var(--card);border:1px solid var(--border);border-radius:var(--radius);padding:1.25rem 1.5rem}
  .stat-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:.875rem}
  .stat-label{font-size:.8125rem;font-weight:500;color:var(--muted-fg)}
  .stat-icon{width:2rem;height:2rem;border-radius:6px;display:flex;align-items:center;justify-content:center}
  .ic-green{background:var(--primary-light);color:var(--primary)}
  .ic-blue{background:#eff6ff;color:#3b82f6}
  .ic-amber{background:#fffbeb;color:#d97706}
  .ic-purple{background:#f5f3ff;color:#7c3aed}
  .stat-val{font-size:1.875rem;font-weight:700;line-height:1;margin-bottom:.375rem}
  .stat-sub{font-size:.8125rem;color:var(--muted-fg)}
  .panel{background:var(--card);border:1px solid var(--border);border-radius:var(--radius);overflow:hidden;margin-bottom:1.5rem}
  .panel-head{display:flex;align-items:center;justify-content:space-between;padding:1rem 1.25rem;border-bottom:1px solid var(--border)}
  .panel-title{font-size:.9375rem;font-weight:600}
  .panel-actions{display:flex;gap:.5rem}
  .tbl{width:100%;border-collapse:collapse}
  .tbl th{padding:.625rem 1rem;text-align:left;font-size:.75rem;font-weight:600;color:var(--muted-fg);text-transform:uppercase;letter-spacing:.04em;background:var(--muted);border-bottom:1px solid var(--border)}
  .tbl td{padding:.875rem 1rem;font-size:.875rem;border-bottom:1px solid var(--border);vertical-align:middle}
  .tbl tbody tr:last-child td{border-bottom:none}
  .tbl tbody tr:hover td{background:var(--muted)}
  .status-badge{display:inline-flex;align-items:center;gap:.3rem;padding:.2rem .625rem;border-radius:100px;font-size:.75rem;font-weight:600;white-space:nowrap}
  .status-badge::before{content:'';width:.4rem;height:.4rem;border-radius:50%;background:currentColor}
  .badge-active{background:#dcfce7;color:#166534}
  .badge-draft{background:#f3f4f6;color:#6b7280}
  .badge-closed{background:#fee2e2;color:#991b1b}
  .badge-new{background:#dbeafe;color:#1d4ed8}
  .badge-review{background:#fef3c7;color:#b45309}
  .badge-interview{background:#ede9fe;color:#6d28d9}
  .badge-offered{background:#dcfce7;color:#166534}
  .badge-hired{background:#064e3b;color:#fff}
  .badge-rejected{background:#fee2e2;color:#991b1b}
  .act-btns{display:flex;gap:.375rem}
  .act-btn{width:1.875rem;height:1.875rem;display:flex;align-items:center;justify-content:center;border-radius:6px;border:1px solid var(--border);background:var(--card);color:var(--muted-fg);cursor:pointer;transition:all .15s;font-family:inherit;text-decoration:none}
  .act-btn:hover{border-color:var(--primary);color:var(--primary);background:var(--primary-light)}
  .act-btn.danger:hover{border-color:#dc2626;color:#dc2626;background:#fef2f2}
  .tbl-ctrl{display:flex;align-items:center;gap:.75rem;padding:1rem 1.25rem;border-bottom:1px solid var(--border);flex-wrap:wrap}
  .search-box{display:flex;align-items:center;gap:.5rem;flex:1;min-width:180px;background:var(--muted);border:1px solid var(--border);border-radius:var(--radius);padding:0 .75rem}
  .search-box svg{color:var(--muted-fg);flex-shrink:0}
  .search-box input{border:none;background:transparent;padding:.5rem 0;font-size:.875rem;color:var(--fg);outline:none;width:100%;font-family:inherit}
  .tbl-select{padding:.5rem .75rem;border:1px solid var(--border);border-radius:var(--radius);font-size:.875rem;color:var(--fg);background:var(--card);outline:none;cursor:pointer;font-family:inherit}
  .tbl-select:focus{border-color:var(--primary)}
  .tab-pills{display:flex;gap:.25rem;flex-wrap:wrap}
  .tab-pill{padding:.375rem .875rem;border-radius:100px;font-size:.8125rem;font-weight:500;cursor:pointer;border:1px solid var(--border);background:var(--card);color:var(--muted-fg);transition:all .15s;font-family:inherit;text-decoration:none}
  .tab-pill:hover{border-color:var(--primary);color:var(--primary)}
  .tab-pill.active{background:var(--primary);border-color:var(--primary);color:#0d1f0d;font-weight:600}
  .app-cell{display:flex;align-items:center;gap:.625rem}
  .app-av{width:2rem;height:2rem;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:.75rem;font-weight:700;color:#fff;flex-shrink:0}
  .app-name{font-size:.875rem;font-weight:600}
  .app-email{font-size:.75rem;color:var(--muted-fg)}
  .chart-wrap{padding:1rem 1.25rem 1.5rem}
  .bar-row{display:flex;align-items:center;gap:.75rem;margin-bottom:.75rem}
  .bar-label{font-size:.8125rem;color:var(--fg);width:140px;flex-shrink:0}
  .bar-track{flex:1;height:8px;background:var(--muted);border-radius:100px;overflow:hidden}
  .bar-fill{height:100%;border-radius:100px;transition:width .4s}
  .bar-count{font-size:.8125rem;color:var(--muted-fg);width:2rem;text-align:right;flex-shrink:0}
  .detail-grid{display:grid;grid-template-columns:1fr 1fr;gap:.625rem 1.5rem;background:var(--muted);border-radius:var(--radius);padding:1.125rem;margin-bottom:1.25rem}
  .df label{font-size:.8rem;color:var(--muted-fg);display:block;margin-bottom:.125rem}
  .df p{font-size:.9375rem;font-weight:500}
  .form-grid{display:grid;grid-template-columns:1fr 1fr;gap:1rem;margin-bottom:1rem}
  .form-grid.full{grid-template-columns:1fr}
  .form-grid.three{grid-template-columns:1fr 1fr 1fr}
  .fg{display:flex;flex-direction:column;gap:.35rem}
  .fg label{font-size:.8125rem;font-weight:500}
  .fg input,.fg select,.fg textarea{padding:.55rem .8rem;border:1.5px solid var(--border);border-radius:var(--radius);font-size:.875rem;color:var(--fg);background:#fff;outline:none;font-family:inherit;transition:border-color .2s;width:100%}
  .fg input:focus,.fg select:focus,.fg textarea:focus{border-color:var(--primary)}
  .fg textarea{resize:vertical;min-height:90px;line-height:1.5}
  .fg .hint{font-size:.75rem;color:var(--muted-fg)}
  .hint{font-size:.75rem;color:var(--muted-fg)}
  .check-row{display:flex;align-items:center;gap:.5rem;cursor:pointer;font-size:.875rem}
  .check-row input{accent-color:var(--primary);width:1rem;height:1rem;cursor:pointer}
  .app-detail{padding:1.5rem}
  .app-detail-head{display:flex;align-items:flex-start;gap:1rem;margin-bottom:1.5rem;padding-bottom:1.25rem;border-bottom:1px solid var(--border)}
  .app-detail-av{width:3.5rem;height:3.5rem;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:1.125rem;font-weight:800;color:#fff;flex-shrink:0}
  .app-detail-title h2{font-size:1.1875rem;font-weight:700;margin-bottom:.25rem}
  .app-detail-title p{font-size:.875rem;color:var(--muted-fg)}
  .pill-tag{display:inline-block;padding:.175rem .6rem;background:var(--muted);border:1px solid var(--border);border-radius:100px;font-size:.75rem;color:var(--muted-fg);margin:.125rem}
  .cover-box{background:var(--muted);border-radius:var(--radius);padding:1rem;font-size:.9rem;color:var(--fg);line-height:1.65;margin-bottom:1.25rem;white-space:pre-wrap}
  .section-h{font-size:.8125rem;font-weight:600;color:var(--muted-fg);text-transform:uppercase;letter-spacing:.05em;margin-bottom:.625rem;margin-top:1.25rem}
  .cv-link{display:inline-flex;align-items:center;gap:.375rem;padding:.5rem .875rem;background:var(--primary-light);border:1px solid var(--primary);border-radius:var(--radius);font-size:.8375rem;font-weight:600;color:var(--primary-dark)}
  .cv-link:hover{background:var(--primary);color:#fff}
  .settings-card{background:var(--card);border:1px solid var(--border);border-radius:var(--radius);max-width:580px;overflow:hidden}
  .settings-body{padding:1.5rem}
`;
