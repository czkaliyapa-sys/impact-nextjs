import sql from '@/lib/db';
import Link from 'next/link';
import { notFound } from 'next/navigation';

function postedAgo(dateStr: string): string {
  const diff = (Date.now() - new Date(dateStr).getTime()) / 1000;
  if (diff < 86400) return 'Today';
  if (diff < 172800) return 'Yesterday';
  if (diff < 604800) return `${Math.floor(diff / 86400)} days ago`;
  if (diff < 1209600) return '1 week ago';
  if (diff < 2592000) return `${Math.floor(diff / 604800)} weeks ago`;
  return new Date(dateStr).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

function fmtDate(d: string | null): string {
  if (!d) return '';
  return new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

export default async function JobDetailPage({ params }: { params: { id: string } }) {
  const id = parseInt(params.id, 10);
  if (!id) notFound();

  const rows = await sql(`SELECT * FROM impact_jobs WHERE id=$1 AND status='active'`, [id]);
  if (!rows.length) notFound();

  const job = rows[0];

  // Increment views (fire and forget)
  sql(`UPDATE impact_jobs SET views = views + 1 WHERE id=$1`, [id]).catch(() => {});

  const requirements = job.requirements
    ? job.requirements.split('\n').map((s: string) => s.trim()).filter(Boolean)
    : [];
  const benefits = job.benefits
    ? job.benefits.split('\n').map((s: string) => s.trim()).filter(Boolean)
    : [];
  const tags = job.tags
    ? job.tags.split(',').map((s: string) => s.trim()).filter(Boolean)
    : [];
  const fullDescParas = job.full_description
    ? job.full_description.split('\n\n').map((s: string) => s.trim()).filter(Boolean)
    : [];
  const closingDisplay = job.closing_date ? fmtDate(job.closing_date) : 'Open';

  return (
    <>
      <style>{`
        :root{--primary:#65B268;--primary-dark:#4a9a4d;--primary-light:#e8f5e8}
        .jd-hero{background:linear-gradient(135deg,#1a3a1b 0%,#2d5e30 50%,#3d7a40 100%);padding:2rem 1.5rem;color:#fff}
        .jd-hero .container{max-width:1100px;margin:0 auto}
        .breadcrumb{display:flex;align-items:center;gap:.375rem;font-size:.8125rem;color:rgba(255,255,255,.6);margin-bottom:1.25rem;flex-wrap:wrap}
        .breadcrumb a{color:rgba(255,255,255,.6);text-decoration:none}
        .breadcrumb a:hover{color:#fff}
        .breadcrumb-sep{color:rgba(255,255,255,.35)}
        .breadcrumb-current{color:#fff}
        .jd-header-grid{display:grid;grid-template-columns:1fr auto;gap:1.5rem;align-items:start}
        .jd-logo-area{display:flex;align-items:flex-start;gap:1rem}
        .jd-logo{width:3.5rem;height:3.5rem;background:#65B268;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:.8rem;font-weight:900;color:#0d1f0d;flex-shrink:0;letter-spacing:.04em}
        .jd-title{font-size:clamp(1.25rem,3vw,1.875rem);font-weight:800;margin-bottom:.25rem;line-height:1.25}
        .jd-company{font-size:.875rem;color:rgba(255,255,255,.7);margin-bottom:.75rem}
        .jd-meta-pills{display:flex;gap:.5rem;flex-wrap:wrap}
        .jd-pill{display:inline-flex;align-items:center;gap:.35rem;padding:.3rem .75rem;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.2);border-radius:100px;font-size:.8125rem;color:rgba(255,255,255,.9)}
        .jd-header-cta{display:flex;flex-direction:column;gap:.625rem;align-items:flex-end}
        .btn{display:inline-flex;align-items:center;gap:.375rem;padding:.6rem 1.25rem;border-radius:10px;font-size:.9rem;font-weight:600;text-decoration:none;cursor:pointer;border:none;font-family:inherit;transition:all .2s;justify-content:center}
        .btn-primary{background:#65B268;color:#0d1f0d;border:2px solid #65B268}
        .btn-primary:hover{background:#4a9a4d;border-color:#4a9a4d;color:#fff}
        .btn-outline{background:rgba(255,255,255,.1);color:rgba(255,255,255,.85);border:1.5px solid rgba(255,255,255,.25)}
        .btn-outline:hover{background:rgba(255,255,255,.2);color:#fff}
        .btn-outline-dark{background:#fff;color:#374151;border:1.5px solid #e5e7eb}
        .btn-outline-dark:hover{border-color:#65B268;color:#65B268}
        .btn-lg{padding:.875rem 1.75rem;font-size:1rem}
        .btn-sm{padding:.4rem 1rem;font-size:.8125rem}
        .jd-content{background:#f0f2f5;padding:2.5rem 0 4rem}
        .jd-content .container{max-width:1100px;margin:0 auto;padding:0 1.5rem}
        .jd-layout{display:grid;grid-template-columns:1fr 340px;gap:1.75rem;align-items:start}
        .jd-body{display:flex;flex-direction:column;gap:1.25rem}
        .job-section{background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:1.5rem}
        .job-section h3{display:flex;align-items:center;gap:.5rem;font-size:1rem;font-weight:700;color:#111827;margin-bottom:1rem;padding-bottom:.75rem;border-bottom:1px solid #f3f4f6}
        .job-section h3 svg{color:#65B268}
        .job-section p{font-size:.9375rem;color:#374151;line-height:1.7;margin-bottom:.875rem}
        .job-section p:last-child{margin-bottom:0}
        .job-section ul{padding-left:1.25rem;display:flex;flex-direction:column;gap:.4rem}
        .job-section ul li{font-size:.9375rem;color:#374151;line-height:1.6}
        .perks-grid{display:grid;grid-template-columns:1fr 1fr;gap:.625rem}
        .perk-item{display:flex;align-items:center;gap:.5rem;font-size:.875rem;color:#374151}
        .perk-item svg{color:#65B268;flex-shrink:0}
        .job-tags{display:flex;gap:.375rem;flex-wrap:wrap;margin-top:.75rem}
        .job-tag{font-size:.75rem;padding:.2rem .65rem;background:#f3f4f6;border:1px solid #e5e7eb;border-radius:100px;color:#374151}
        .jd-apply-card{background:#fff;border:1.5px solid #e5e7eb;border-radius:14px;overflow:hidden;position:sticky;top:5.5rem}
        .jd-apply-title{background:#111827;color:#fff;padding:1.125rem 1.375rem;font-size:.9375rem;font-weight:700;margin:0}
        .jd-summary{list-style:none;padding:1.25rem;display:flex;flex-direction:column;gap:.75rem;border-bottom:1px solid #f3f4f6}
        .jd-summary-item{display:flex;align-items:flex-start;gap:.625rem;font-size:.875rem;color:#374151}
        .jd-summary-item svg{color:#65B268;flex-shrink:0;margin-top:2px}
        .apply-btn-stack{padding:1.125rem;display:flex;flex-direction:column;gap:.625rem;border-bottom:1px solid #f3f4f6}
        .apply-btn-stack .btn-primary{background:#65B268;color:#0d1f0d;border:none;border-radius:10px;padding:.875rem;font-size:.9375rem;justify-content:center}
        .apply-btn-stack .btn-outline-dark{background:#fff;color:#374151;border:1.5px solid #e5e7eb;border-radius:10px;padding:.75rem;justify-content:center}
        .apply-btn-stack .btn-outline-dark:hover{border-color:#65B268;color:#65B268}
        .jd-card-footer{padding:1rem 1.25rem}
        .jd-share-row{display:flex;align-items:center;justify-content:space-between;margin-bottom:.625rem;font-size:.8125rem;color:#6b7280}
        .share-btns{display:flex;gap:.375rem}
        .share-btn{width:1.875rem;height:1.875rem;display:inline-flex;align-items:center;justify-content:center;border:1px solid #e5e7eb;border-radius:6px;background:#fff;color:#6b7280;cursor:pointer;text-decoration:none;transition:all .15s}
        .share-btn:hover{border-color:#65B268;color:#65B268}
        .deadline-notice{display:flex;align-items:center;gap:.375rem;font-size:.8125rem;color:#d97706}
        .cqc-badges{display:flex;align-items:center;gap:.625rem;flex-wrap:wrap;padding:.75rem 1.25rem;background:#f9fafb;border-top:1px solid #f3f4f6}
        .cqc-badge{display:inline-flex;align-items:center;gap:.35rem;font-size:.75rem;font-weight:600;color:#374151;padding:.25rem .625rem;background:#fff;border:1px solid #e5e7eb;border-radius:100px}
        @media(max-width:768px){
          .jd-layout{grid-template-columns:1fr}
          .jd-header-grid{grid-template-columns:1fr}
          .jd-header-cta{align-items:flex-start;flex-direction:row}
          .perks-grid{grid-template-columns:1fr}
        }
      `}</style>

      {/* Hero */}
      <section className="jd-hero">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span className="breadcrumb-sep">/</span>
            <Link href="/jobs">Jobs</Link>
            <span className="breadcrumb-sep">/</span>
            <span className="breadcrumb-current">{job.title}</span>
          </nav>

          <div className="jd-header-grid">
            <div className="jd-logo-area">
              <div className="jd-logo">IH</div>
              <div>
                <h1 className="jd-title">{job.title}</h1>
                <p className="jd-company">Impact Healthcare &middot; {job.category}</p>
                <div className="jd-meta-pills">
                  <span className="jd-pill">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
                    {job.location}
                  </span>
                  <span className="jd-pill">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                    {job.type}
                  </span>
                  <span className="jd-pill">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
                    {job.salary}
                  </span>
                  <span className="jd-pill">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="4" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                    Posted {postedAgo(job.created_at)}
                  </span>
                  {job.is_urgent && (
                    <span className="jd-pill" style={{ background: '#fee2e2', color: '#dc2626', borderColor: '#fca5a5' }}>Urgent Hire</span>
                  )}
                </div>
                {tags.length > 0 && (
                  <div className="job-tags">
                    {tags.map((tag: string) => <span key={tag} className="job-tag">{tag}</span>)}
                  </div>
                )}
              </div>
            </div>
            <div className="jd-header-cta">
              <Link href={`/jobs/${job.id}/apply`} className="btn btn-primary btn-lg">Apply Now</Link>
              <Link href="/jobs" className="btn btn-outline btn-sm">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
                Back to Jobs
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="jd-content">
        <div className="container">
          <div className="jd-layout">
            {/* Left: Description */}
            <article className="jd-body">
              <div className="job-section">
                <h3>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="14" x="2" y="7" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
                  About the Role
                </h3>
                {fullDescParas.length > 0
                  ? fullDescParas.map((para: string, i: number) => <p key={i}>{para}</p>)
                  : <p>{job.description}</p>
                }
              </div>

              {requirements.length > 0 && (
                <div className="job-section">
                  <h3>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/></svg>
                    Requirements
                  </h3>
                  <ul>{requirements.map((req: string, i: number) => <li key={i}>{req}</li>)}</ul>
                </div>
              )}

              {benefits.length > 0 && (
                <div className="job-section">
                  <h3>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                    What We Offer
                  </h3>
                  <div className="perks-grid">
                    {benefits.map((benefit: string, i: number) => (
                      <div key={i} className="perk-item">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 11 3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
                        <span>{benefit}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="job-section">
                <h3>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
                  About Impact Healthcare
                </h3>
                <p>Impact Healthcare is a leading provider of home care and nursing services across the UK. We are passionate about enabling people to live well at home with the right support — delivered by people who genuinely care.</p>
                <p>We employ over 2,000 carers nationwide and are regulated by the Care Quality Commission (CQC) in England. We invest heavily in our team through training, career development, and an industry-leading supervision programme.</p>
              </div>
            </article>

            {/* Right: Apply Card */}
            <aside>
              <div className="jd-apply-card">
                <h3 className="jd-apply-title">Apply for this Position</h3>

                <ul className="jd-summary">
                  <li className="jd-summary-item">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
                    <div><strong>{job.location}</strong></div>
                  </li>
                  <li className="jd-summary-item">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                    <div><strong>{job.type}</strong>{job.hours ? ` · ${job.hours}` : ''}</div>
                  </li>
                  <li className="jd-summary-item">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
                    <div><strong>{job.salary}</strong></div>
                  </li>
                  {job.dbs_required && (
                    <li className="jd-summary-item">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                      <div><strong>{job.dbs_required}</strong></div>
                    </li>
                  )}
                  <li className="jd-summary-item">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                    <div>Start: <strong>{job.start_date || 'ASAP'}</strong></div>
                  </li>
                  {job.closing_date && (
                    <li className="jd-summary-item">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="4" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                      <div>Closes: <strong style={{ color: '#dc2626' }}>{closingDisplay}</strong></div>
                    </li>
                  )}
                </ul>

                <div className="apply-btn-stack">
                  <Link href={`/jobs/${job.id}/apply`} className="btn btn-primary btn-lg">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 11 3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
                    Apply Online Now
                  </Link>
                  <a href="tel:+441604000000" className="btn btn-outline-dark">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.36 12 19.79 19.79 0 0 1 1.13 3.2 2 2 0 0 1 3.12 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.09 8.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                    Request a Callback
                  </a>
                </div>

                <div className="jd-card-footer">
                  <div className="jd-share-row">
                    <span>Share this job:</span>
                    <div className="share-btns">
                      <a className="share-btn" title="Share on LinkedIn" href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(`https://impacthealthcare.co.uk/jobs/${job.id}`)}`} target="_blank" rel="noopener">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg>
                      </a>
                      <a className="share-btn" title="Share by email" href={`mailto:?subject=${encodeURIComponent(`Job: ${job.title} at Impact Healthcare`)}&body=${encodeURIComponent(`I thought you might be interested: https://impacthealthcare.co.uk/jobs/${job.id}`)}`}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
                      </a>
                    </div>
                  </div>
                  {job.closing_date && (
                    <p className="deadline-notice">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
                      Applications close {closingDisplay}
                    </p>
                  )}
                </div>

                <div className="cqc-badges">
                  <span className="cqc-badge">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                    CQC Regulated
                  </span>
                  <span className="cqc-badge">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 11 3 3L22 4"/></svg>
                    DBS Checked
                  </span>
                  <span className="cqc-badge">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/></svg>
                    Quick Apply
                  </span>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
