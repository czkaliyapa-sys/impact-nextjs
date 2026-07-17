import sql from '@/lib/db';
import Link from 'next/link';

interface SearchParams {
  q?: string;
  location?: string;
  'category[]'?: string | string[];
  'region[]'?: string | string[];
  'type[]'?: string | string[];
  pay_min?: string;
  pay_max?: string;
  posted?: string;
  sort?: string;
  page?: string;
}

function postedAgo(dateStr: string): string {
  const diff = (Date.now() - new Date(dateStr).getTime()) / 1000;
  if (diff < 3600) return 'Just now';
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

function buildUrl(base: string, params: Record<string, string | string[] | number | undefined>): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === '') continue;
    if (Array.isArray(v)) { v.forEach((x) => sp.append(k, x)); }
    else sp.set(k, String(v));
  }
  const qs = sp.toString();
  return qs ? `${base}?${qs}` : base;
}

export default async function JobsPage({ searchParams }: { searchParams: SearchParams }) {
  const q = (searchParams.q ?? '').trim();
  const location = (searchParams.location ?? '').trim();
  const cats = [searchParams['category[]'] ?? []].flat().filter(Boolean);
  const regions = [searchParams['region[]'] ?? []].flat().filter(Boolean);
  const types = [searchParams['type[]'] ?? []].flat().filter(Boolean);
  const payMin = searchParams.pay_min ? parseFloat(searchParams.pay_min) : null;
  const payMax = searchParams.pay_max ? parseFloat(searchParams.pay_max) : null;
  const posted = searchParams.posted ?? '';
  const sort = searchParams.sort ?? '';
  const page = Math.max(1, parseInt(searchParams.page ?? '1', 10));
  const perPage = 10;

  // Build filters
  const conditions: string[] = ["j.status = 'active'"];
  const params: (string | number)[] = [];
  let pIdx = 1;

  if (q) {
    conditions.push(`(j.title ILIKE $${pIdx} OR j.description ILIKE $${pIdx+1} OR j.category ILIKE $${pIdx+2} OR j.tags ILIKE $${pIdx+3})`);
    const like = `%${q}%`;
    params.push(like, like, like, like);
    pIdx += 4;
  }
  if (location) {
    conditions.push(`(j.location ILIKE $${pIdx} OR j.region ILIKE $${pIdx+1})`);
    const like = `%${location}%`;
    params.push(like, like);
    pIdx += 2;
  }
  if (cats.length) {
    const placeholders = cats.map((_, i) => `$${pIdx + i}`).join(',');
    conditions.push(`j.category IN (${placeholders})`);
    params.push(...cats);
    pIdx += cats.length;
  }
  if (regions.length) {
    const placeholders = regions.map((_, i) => `$${pIdx + i}`).join(',');
    conditions.push(`j.region IN (${placeholders})`);
    params.push(...regions);
    pIdx += regions.length;
  }
  if (types.length) {
    const placeholders = types.map((_, i) => `$${pIdx + i}`).join(',');
    conditions.push(`j.type IN (${placeholders})`);
    params.push(...types);
    pIdx += types.length;
  }
  if (payMin !== null) {
    conditions.push(`(j.pay_max >= $${pIdx} OR j.pay_min >= $${pIdx+1})`);
    params.push(payMin, payMin);
    pIdx += 2;
  }
  if (payMax !== null) {
    conditions.push(`j.pay_min <= $${pIdx}`);
    params.push(payMax);
    pIdx += 1;
  }
  if (posted) {
    const daysMap: Record<string, number> = { 'last-24-hours': 1, 'last-3-days': 3, 'last-week': 7, 'last-2-weeks': 14 };
    const days = daysMap[posted];
    if (days) {
      conditions.push(`j.created_at >= NOW() - INTERVAL '${days} days'`);
    }
  }

  const whereSQL = conditions.join(' AND ');

  const orderSQL = sort === 'salary'
    ? 'j.pay_max DESC NULLS LAST, j.pay_min DESC NULLS LAST'
    : sort === 'closing'
    ? 'j.closing_date ASC NULLS LAST'
    : 'j.is_featured DESC, j.is_urgent DESC, j.created_at DESC';

  // Count
  const countRows = await sql(`SELECT COUNT(*) AS cnt FROM impact_jobs j WHERE ${whereSQL}`, params);
  const total = parseInt(String(countRows[0].cnt), 10);
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const currentPage = Math.min(page, totalPages);
  const offset = (currentPage - 1) * perPage;

  // Jobs
  const jobs = await sql(
    `SELECT j.* FROM impact_jobs j WHERE ${whereSQL} ORDER BY ${orderSQL} LIMIT ${perPage} OFFSET ${offset}`,
    params
  );

  // Sidebar counts
  const catRows = await sql(`SELECT category, COUNT(*) AS cnt FROM impact_jobs WHERE status='active' GROUP BY category ORDER BY cnt DESC`);
  const regionRows = await sql(`SELECT region, COUNT(*) AS cnt FROM impact_jobs WHERE status='active' GROUP BY region ORDER BY cnt DESC`);
  const typeRows = await sql(`SELECT type, COUNT(*) AS cnt FROM impact_jobs WHERE status='active' GROUP BY type ORDER BY cnt DESC`);
  const totalActive = parseInt(String((await sql(`SELECT COUNT(*) AS cnt FROM impact_jobs WHERE status='active'`))[0].cnt), 10);

  const baseFilterParams: Record<string, string | string[]> = {};
  if (q) baseFilterParams.q = q;
  if (location) baseFilterParams.location = location;
  if (sort) baseFilterParams.sort = sort;

  function pagerUrl(p: number): string {
    const urlParams: Record<string, string | string[]> = { ...baseFilterParams };
    if (cats.length) urlParams['category[]'] = cats;
    if (regions.length) urlParams['region[]'] = regions;
    if (types.length) urlParams['type[]'] = types;
    if (payMin !== null) urlParams.pay_min = String(payMin);
    if (payMax !== null) urlParams.pay_max = String(payMax);
    if (posted) urlParams.posted = posted;
    if (p > 1) urlParams.page = String(p);
    return buildUrl('/jobs', urlParams);
  }

  const start = Math.max(1, currentPage - 2);
  const end = Math.min(totalPages, currentPage + 2);

  return (
    <>
      <style>{`
        :root{--primary:#65B268;--primary-dark:#4a9a4d;--primary-light:#e8f5e8}
        .jobs-hero{background:linear-gradient(135deg,#1a3a1b 0%,#2d5e30 40%,#65B268 100%);padding:3.5rem 1.5rem 2.5rem;text-align:center;color:#fff}
        .jobs-hero h1{font-size:clamp(1.75rem,4vw,2.75rem);font-weight:800;margin-bottom:.75rem}
        .jobs-hero-sub{font-size:1.0625rem;color:rgba(255,255,255,.82);margin-bottom:2rem}
        .jobs-search-form .search-inputs{display:flex;gap:.625rem;max-width:700px;margin:0 auto;flex-wrap:wrap}
        .search-input-group{flex:1;min-width:180px;display:flex;align-items:center;gap:.5rem;background:rgba(255,255,255,.15);border:1.5px solid rgba(255,255,255,.3);border-radius:10px;padding:0 1rem}
        .search-input-group svg{color:rgba(255,255,255,.7);flex-shrink:0}
        .search-input-group input{background:none;border:none;outline:none;padding:.75rem 0;font-size:.9375rem;color:#fff;width:100%;font-family:inherit}
        .search-input-group input::placeholder{color:rgba(255,255,255,.6)}
        .btn-search{padding:.75rem 1.75rem;background:#fff;color:#1a3a1b;border:none;border-radius:10px;font-size:.9375rem;font-weight:700;cursor:pointer;white-space:nowrap;transition:background .2s;font-family:inherit}
        .btn-search:hover{background:#e8f5e8}
        .popular-tags{margin-top:1.25rem;display:flex;align-items:center;gap:.5rem;justify-content:center;flex-wrap:wrap}
        .popular-tags-label{font-size:.8125rem;color:rgba(255,255,255,.6)}
        .popular-tag{display:inline-block;padding:.275rem .875rem;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.25);border-radius:100px;font-size:.8125rem;color:rgba(255,255,255,.85);text-decoration:none;transition:all .2s}
        .popular-tag:hover{background:rgba(255,255,255,.22);color:#fff}
        .jobs-stats-bar{background:#2d5e30;padding:.75rem 1.5rem}
        .stats-bar-inner{max-width:900px;margin:0 auto;display:flex;align-items:center;justify-content:space-around;gap:1.5rem;flex-wrap:wrap}
        .stats-item{display:flex;align-items:center;gap:.5rem;color:rgba(255,255,255,.9);font-size:.875rem}
        .stats-item svg{color:#a8d5a8}
        .jobs-content{background:#f0f2f5;padding:2rem 0 3rem}
        .container{max-width:1200px;margin:0 auto;padding:0 1.5rem}
        .mobile-filter-toggle{display:none;align-items:center;gap:.5rem;margin-bottom:1rem;padding:.625rem 1rem;background:#fff;border:1px solid #e5e7eb;border-radius:8px;font-size:.875rem;font-weight:500;cursor:pointer;font-family:inherit}
        .jobs-layout{display:grid;grid-template-columns:280px 1fr;gap:1.5rem;align-items:start}
        .jobs-sidebar{}
        .sidebar-top{display:flex;align-items:center;justify-content:space-between;margin-bottom:.875rem}
        .sidebar-top h3{font-size:.9375rem;font-weight:700;color:#111827}
        .clear-filters-btn{font-size:.8125rem;color:#65B268;text-decoration:none;font-weight:500}
        .clear-filters-btn:hover{text-decoration:underline}
        .filter-card{background:#fff;border:1px solid #e5e7eb;border-radius:10px;overflow:hidden}
        .filter-group{border-bottom:1px solid #f3f4f6}
        .filter-group:last-child{border-bottom:none}
        .filter-group-header{width:100%;display:flex;align-items:center;justify-content:space-between;padding:.875rem 1rem;background:none;border:none;cursor:pointer;font-family:inherit;transition:background .15s}
        .filter-group-header:hover{background:#fafafa}
        .filter-group-title{font-size:.8125rem;font-weight:600;color:#374151}
        .filter-chevron{transition:transform .2s;color:#9ca3af}
        .filter-group-body{padding:0 1rem .875rem}
        .filter-options{display:flex;flex-direction:column;gap:.4rem}
        .filter-option{display:flex;align-items:center;gap:.5rem;cursor:pointer;font-size:.8125rem}
        .filter-option input{accent-color:#65B268;cursor:pointer;width:14px;height:14px;flex-shrink:0}
        .filter-option-text{flex:1;color:#374151}
        .filter-count{font-size:.75rem;color:#9ca3af;background:#f3f4f6;padding:.1rem .4rem;border-radius:100px}
        .pay-range-inputs{display:grid;grid-template-columns:1fr 1fr;gap:.75rem}
        .pay-range-inputs label{font-size:.75rem;color:#6b7280;display:block;margin-bottom:.25rem}
        .pay-range-inputs select{width:100%;padding:.45rem .6rem;border:1.5px solid #e5e7eb;border-radius:6px;font-size:.8125rem;color:#374151;outline:none;font-family:inherit;cursor:pointer;background:#fff}
        .pay-range-inputs select:focus{border-color:#65B268}
        .results-header{display:flex;align-items:center;justify-content:space-between;margin-bottom:1rem;gap:1rem;flex-wrap:wrap}
        .results-count{font-size:.875rem;color:#6b7280}
        .results-count strong{color:#111827}
        .sort-row{display:flex;align-items:center;gap:.5rem;font-size:.875rem;color:#6b7280}
        .sort-row select{padding:.4rem .75rem;border:1.5px solid #e5e7eb;border-radius:8px;font-size:.875rem;color:#374151;outline:none;cursor:pointer;background:#fff;font-family:inherit}
        .sort-row select:focus{border-color:#65B268}
        .job-cards{display:flex;flex-direction:column;gap:1rem}
        .job-card{background:#fff;border:1.5px solid #e5e7eb;border-radius:12px;padding:1.25rem;transition:box-shadow .2s,border-color .2s}
        .job-card:hover{box-shadow:0 4px 20px rgba(0,0,0,.08);border-color:#c9e6ca}
        .job-card--featured{border-color:#a8d5aa;background:linear-gradient(135deg,#fff 0%,#fafffe 100%)}
        .job-card-top{margin-bottom:.875rem}
        .job-org{display:flex;align-items:flex-start;gap:.875rem}
        .company-logo{width:2.75rem;height:2.75rem;background:#65B268;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:.75rem;font-weight:900;color:#0d1f0d;flex-shrink:0;letter-spacing:.04em}
        .job-card-badges{display:flex;gap:.375rem;flex-wrap:wrap}
        .badge{display:inline-flex;align-items:center;padding:.15rem .6rem;border-radius:100px;font-size:.7rem;font-weight:700;text-transform:uppercase;letter-spacing:.02em}
        .badge-featured{background:#fef9c3;color:#713f12}
        .badge-urgent{background:#fee2e2;color:#991b1b}
        .badge-full-time{background:#dcfce7;color:#166534}
        .badge-part-time{background:#dbeafe;color:#1d4ed8}
        .badge-bank{background:#f3e8ff;color:#6b21a8}
        .job-title-link{display:block;font-size:1rem;font-weight:700;color:#111827;text-decoration:none;margin-bottom:.2rem;line-height:1.3}
        .job-title-link:hover{color:#65B268}
        .job-company-row{font-size:.8125rem;color:#6b7280}
        .job-meta-row{display:flex;align-items:center;gap:1rem;flex-wrap:wrap;margin-bottom:.75rem}
        .job-meta-item{display:flex;align-items:center;gap:.3rem;font-size:.8125rem;color:#6b7280}
        .job-meta-item svg{color:#9ca3af;flex-shrink:0}
        .job-desc{font-size:.875rem;color:#4b5563;line-height:1.6;margin-bottom:.75rem;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
        .job-tags{display:flex;gap:.375rem;flex-wrap:wrap;margin-bottom:.875rem}
        .job-tag{font-size:.75rem;padding:.2rem .65rem;background:#f3f4f6;border:1px solid #e5e7eb;border-radius:100px;color:#374151}
        .job-card-footer{display:flex;align-items:center;justify-content:space-between;gap:.75rem;flex-wrap:wrap;padding-top:.875rem;border-top:1px solid #f3f4f6}
        .job-footer-meta{display:flex;align-items:center;gap:1rem;flex-wrap:wrap}
        .job-posted{display:flex;align-items:center;gap:.3rem;font-size:.8125rem;color:#9ca3af}
        .job-closing{display:flex;align-items:center;gap:.3rem;font-size:.8125rem;color:#d97706;font-weight:500}
        .job-card-actions{display:flex;gap:.5rem}
        .btn{display:inline-flex;align-items:center;gap:.375rem;padding:.45rem 1rem;border-radius:8px;font-size:.8125rem;font-weight:600;text-decoration:none;cursor:pointer;border:none;font-family:inherit;transition:all .2s}
        .btn-primary{background:#65B268;color:#0d1f0d;border:1.5px solid #65B268}
        .btn-primary:hover{background:#4a9a4d;border-color:#4a9a4d;color:#fff}
        .btn-outline{background:#fff;color:#374151;border:1.5px solid #e5e7eb}
        .btn-outline:hover{border-color:#65B268;color:#65B268}
        .btn-sm{padding:.35rem .875rem;font-size:.8125rem}
        .pagination{display:flex;align-items:center;gap:.375rem;justify-content:center;margin-top:2rem;flex-wrap:wrap}
        .page-btn{display:inline-flex;align-items:center;justify-content:center;min-width:2.25rem;height:2.25rem;padding:0 .625rem;border-radius:8px;font-size:.875rem;font-weight:500;text-decoration:none;border:1.5px solid #e5e7eb;background:#fff;color:#374151;transition:all .2s;cursor:pointer}
        .page-btn:hover:not(.active):not(.disabled){border-color:#65B268;color:#65B268}
        .page-btn.active{background:#65B268;border-color:#65B268;color:#fff;font-weight:700}
        .page-btn.disabled{opacity:.4;cursor:default}
        .page-dots{color:#9ca3af;padding:0 .25rem}
        .empty-jobs{text-align:center;padding:3rem 1rem;color:#6b7280}
        .empty-jobs svg{margin-bottom:1rem;opacity:.4}
        .empty-jobs h3{font-size:1.125rem;color:#374151;margin-bottom:.5rem}
        @media(max-width:768px){
          .jobs-layout{grid-template-columns:1fr}
          .jobs-sidebar{display:none}
          .jobs-sidebar.open{display:block}
          .mobile-filter-toggle{display:flex}
        }
      `}</style>

      {/* Hero */}
      <section className="jobs-hero">
        <h1>Find Your Healthcare Career</h1>
        <p className="jobs-hero-sub">Join Impact Healthcare â€” making a real difference in people&apos;s lives every day</p>
        <form className="jobs-search-form" action="/jobs" method="GET">
          <div className="search-inputs">
            <div className="search-input-group">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
              <input type="text" name="q" placeholder="Job title, role or keywords" defaultValue={q} />
            </div>
            <div className="search-input-group">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
              <input type="text" name="location" placeholder="Town, city or postcode" defaultValue={location} />
            </div>
            <button type="submit" className="btn-search">Search Jobs</button>
          </div>
        </form>
        <div className="popular-tags">
          <span className="popular-tags-label">Popular:</span>
          <Link href="/jobs?q=Care+Worker" className="popular-tag">Care Worker</Link>
          <Link href="/jobs?q=Nurse" className="popular-tag">Nurse</Link>
          <Link href="/jobs?q=Live-In" className="popular-tag">Live-In Carer</Link>
          <Link href="/jobs?q=Dementia" className="popular-tag">Dementia Specialist</Link>
          <Link href="/jobs?type[]=Part+Time" className="popular-tag">Part Time</Link>
        </div>
      </section>

      {/* Stats Bar */}
      <div className="jobs-stats-bar">
        <div className="stats-bar-inner">
          <div className="stats-item">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="14" x="2" y="7" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
            <span><strong>{totalActive}</strong> live positions</span>
          </div>
          <div className="stats-item">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            <span>Updated <strong>daily</strong></span>
          </div>
          <div className="stats-item">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m9 11 3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
            <span>Apply in <strong>minutes</strong></span>
          </div>
          <div className="stats-item">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            <span><strong>CQC</strong> regulated employer</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <section className="jobs-content">
        <div className="container">
          <div className="jobs-layout">
            {/* Sidebar */}
            <aside className="jobs-sidebar">
              <div className="sidebar-top">
                <h3>Filter Jobs</h3>
                <Link href={q ? `/jobs?q=${encodeURIComponent(q)}` : '/jobs'} className="clear-filters-btn">Clear all</Link>
              </div>
              <form action="/jobs" method="GET" id="filter-form" style={{ display: 'none' }}>
                {q && <input type="hidden" name="q" value={q} />}
                {location && <input type="hidden" name="location" value={location} />}
                {sort && <input type="hidden" name="sort" value={sort} />}
              </form>
              <div className="filter-card">
                {/* Category */}
                <div className="filter-group">
                  <button type="button" className="filter-group-header">
                    <span className="filter-group-title">Job Category</span>
                    <svg className="filter-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                  </button>
                  <div className="filter-group-body">
                    <div className="filter-options">
                      {catRows.map((row: any) => (
                        <label key={row.category} className="filter-option">
                          <input type="checkbox" name="category[]" value={row.category} form="filter-form" defaultChecked={cats.includes(row.category)} />
                          <span className="filter-option-text">{row.category}</span>
                          <span className="filter-count">{row.cnt}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
                {/* Region */}
                <div className="filter-group">
                  <button type="button" className="filter-group-header">
                    <span className="filter-group-title">Region</span>
                    <svg className="filter-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                  </button>
                  <div className="filter-group-body">
                    <div className="filter-options">
                      {regionRows.map((row: any) => (
                        <label key={row.region} className="filter-option">
                          <input type="checkbox" name="region[]" value={row.region} form="filter-form" defaultChecked={regions.includes(row.region)} />
                          <span className="filter-option-text">{row.region}</span>
                          <span className="filter-count">{row.cnt}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
                {/* Contract Type */}
                <div className="filter-group">
                  <button type="button" className="filter-group-header">
                    <span className="filter-group-title">Contract Type</span>
                    <svg className="filter-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                  </button>
                  <div className="filter-group-body">
                    <div className="filter-options">
                      {typeRows.map((row: any) => (
                        <label key={row.type} className="filter-option">
                          <input type="checkbox" name="type[]" value={row.type} form="filter-form" defaultChecked={types.includes(row.type)} />
                          <span className="filter-option-text">{row.type}</span>
                          <span className="filter-count">{row.cnt}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
                {/* Pay Range */}
                <div className="filter-group">
                  <button type="button" className="filter-group-header">
                    <span className="filter-group-title">Pay Range</span>
                    <svg className="filter-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                  </button>
                  <div className="filter-group-body">
                    <div className="pay-range-inputs">
                      <div>
                        <label>Min (Â£/hr)</label>
                        <select name="pay_min" form="filter-form" defaultValue={payMin ?? ''}>
                          <option value="">Any</option>
                          {[10,11,12,13,14,15,20,25,30].map(v => <option key={v} value={v}>{v}</option>)}
                        </select>
                      </div>
                      <div>
                        <label>Max (Â£/hr)</label>
                        <select name="pay_max" form="filter-form" defaultValue={payMax ?? ''}>
                          <option value="">Any</option>
                          {[12,13,15,18,20,25,30,40].map(v => <option key={v} value={v}>{v}</option>)}
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
                {/* Date Posted */}
                <div className="filter-group">
                  <button type="button" className="filter-group-header">
                    <span className="filter-group-title">Date Posted</span>
                    <svg className="filter-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                  </button>
                  <div className="filter-group-body">
                    <div className="filter-options">
                      {[
                        { val: 'last-24-hours', label: 'Last 24 hours' },
                        { val: 'last-3-days', label: 'Last 3 days' },
                        { val: 'last-week', label: 'Last week' },
                        { val: 'last-2-weeks', label: 'Last 2 weeks' },
                      ].map(opt => (
                        <label key={opt.val} className="filter-option">
                          <input type="radio" name="posted" value={opt.val} form="filter-form" defaultChecked={posted === opt.val} />
                          <span className="filter-option-text">{opt.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </aside>

            {/* Job listings */}
            <main>
              <div className="results-header">
                <p className="results-count">
                  {total === 0 ? 'No jobs found' : (
                    <>Showing <strong>{(currentPage - 1) * perPage + 1}â€“{Math.min(currentPage * perPage, total)}</strong> of <strong>{total}</strong> job{total !== 1 ? 's' : ''}</>
                  )}
                </p>
                <div className="sort-row">
                  <label htmlFor="sort-select">Sort by:</label>
                  <select id="sort-select" name="sort" form="filter-form" defaultValue={sort}>
                    <option value="">Most Relevant</option>
                    <option value="salary">Salary (Highest)</option>
                    <option value="closing">Closing Soon</option>
                  </select>
                </div>
              </div>

              {jobs.length === 0 ? (
                <div className="empty-jobs">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#d1d5db" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
                  <h3>No jobs found</h3>
                  <p>Try adjusting your search terms or removing some filters.</p>
                  <Link href="/jobs" style={{ display: 'inline-block', marginTop: '1rem', color: '#65B268', fontWeight: 600, textDecoration: 'none' }}>View all jobs</Link>
                </div>
              ) : (
                <div className="job-cards">
                  {jobs.map((job: any) => {
                    const tags = job.tags ? job.tags.split(',').map((t: string) => t.trim()).filter(Boolean) : [];
                    const typeClass = job.type === 'Part Time' ? 'badge-part-time' : job.type === 'Bank / Relief' ? 'badge-bank' : 'badge-full-time';
                    return (
                      <div key={job.id} className={`job-card${job.is_featured ? ' job-card--featured' : ''}`}>
                        <div className="job-card-top">
                          <div className="job-org">
                            <div className="company-logo">IH</div>
                            <div>
                              <div className="job-card-badges" style={{ marginBottom: '0.3rem' }}>
                                {job.is_featured && <span className="badge badge-featured">&#9733; Featured</span>}
                                {job.is_urgent && <span className="badge badge-urgent">Urgent</span>}
                                <span className={`badge ${typeClass}`}>{job.type}</span>
                              </div>
                              <Link href={`/jobs/${job.id}`} className="job-title-link">{job.title}</Link>
                              <div className="job-company-row">Impact Healthcare &middot; {job.category}</div>
                            </div>
                          </div>
                        </div>
                        <div className="job-meta-row">
                          <span className="job-meta-item">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
                            {job.location}
                          </span>
                          <span className="job-meta-item">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                            {job.type}
                          </span>
                          <span className="job-meta-item">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
                            {job.salary}
                          </span>
                        </div>
                        <p className="job-desc">{job.description}</p>
                        {tags.length > 0 && (
                          <div className="job-tags">
                            {tags.map((tag: string) => <span key={tag} className="job-tag">{tag}</span>)}
                          </div>
                        )}
                        <div className="job-card-footer">
                          <div className="job-footer-meta">
                            <span className="job-posted">
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'inline', verticalAlign: '-1px' }}><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                              {postedAgo(job.created_at)}
                            </span>
                            {job.closing_date && (
                              <span className="job-closing">
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="4" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                                Closes {fmtDate(job.closing_date)}
                              </span>
                            )}
                          </div>
                          <div className="job-card-actions">
                            <Link href={`/jobs/${job.id}`} className="btn btn-outline btn-sm">View</Link>
                            <Link href={`/jobs/${job.id}/apply`} className="btn btn-primary btn-sm">Apply Now</Link>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Pagination */}
              {totalPages > 1 && (
                <nav className="pagination" aria-label="Job listing pages">
                  {currentPage > 1 ? (
                    <Link href={pagerUrl(currentPage - 1)} className="page-btn">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
                    </Link>
                  ) : (
                    <span className="page-btn disabled">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
                    </span>
                  )}
                  {start > 1 && <><Link href={pagerUrl(1)} className="page-btn">1</Link>{start > 2 && <span className="page-dots">&hellip;</span>}</>}
                  {Array.from({ length: end - start + 1 }, (_, i) => start + i).map(p => (
                    <Link key={p} href={pagerUrl(p)} className={`page-btn${p === currentPage ? ' active' : ''}`}>{p}</Link>
                  ))}
                  {end < totalPages && <>{end < totalPages - 1 && <span className="page-dots">&hellip;</span>}<Link href={pagerUrl(totalPages)} className="page-btn">{totalPages}</Link></>}
                  {currentPage < totalPages ? (
                    <Link href={pagerUrl(currentPage + 1)} className="page-btn">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
                    </Link>
                  ) : (
                    <span className="page-btn disabled">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
                    </span>
                  )}
                </nav>
              )}
            </main>
          </div>
        </div>
      </section>

      <script dangerouslySetInnerHTML={{ __html: `
        document.querySelectorAll('[form="filter-form"]').forEach(function(el){
          el.addEventListener('change',function(){document.getElementById('filter-form').submit();});
        });
        document.querySelectorAll('#filter-form input,#filter-form select').forEach(function(el){
          el.addEventListener('change',function(){document.getElementById('filter-form').submit();});
        });
      ` }} />
    </>
  );
}
