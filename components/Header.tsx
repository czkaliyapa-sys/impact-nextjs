'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';

const nav = [
  {
    name: 'Home Care Services',
    href: '#services',
    items: [
      { label: 'Live-In Care', href: '/live-in-care' },
      { label: 'Visiting Care', href: '/visiting-care' },
      { label: 'Hospital Care', href: '/hospital-care' },
      { label: 'Respite Care', href: '/respite-care' },
      { label: 'Medication Support', href: '#services' },
      { label: 'Meal Preparation', href: '#services' },
    ],
  },
  {
    name: 'Condition-led Care',
    href: '#services',
    items: [
      { label: 'Dementia Care', href: '/dementia-care' },
      { label: "Parkinson's Care", href: '/parkinsons-care' },
      { label: 'Stroke Recovery', href: '/stroke-care' },
      { label: 'Brain Injury Care', href: '/brain-injury-care' },
      { label: 'Palliative Care', href: '/palliative-care' },
      { label: 'Nursing Care', href: '/nursing-care' },
      { label: 'Complex Care', href: '/complex-care' },
      { label: 'Spinal Injury Care', href: '/spinal-injury-care' },
    ],
  },
  {
    name: 'Everyday Care',
    href: '#services',
    items: [
      { label: 'Companionship Care', href: '/companionship-care' },
      { label: 'Palliative Care', href: '/palliative-care' },
      { label: 'Personal Care', href: '/personal-care' },
      { label: 'Overnight Care', href: '/overnight-care' },
      { label: 'Domiciliary Care', href: '/domiciliary-care' },
      { label: 'Young Adults', href: '/young-adults-care' },
      { label: 'Elderly Care', href: '/elderly-care' },
    ],
  },
  {
    name: 'Cost of Care',
    href: '#',
    items: [
      { label: 'Cost of Live-In Care', href: '/cost-of-live-in-care' },
      { label: 'Cost of Visiting Care', href: '/cost-of-visiting-care' },
      { label: 'Cost of Respite Care', href: '/cost-of-respite-care' },
      { label: 'Cost of Overnight Care', href: '/cost-of-overnight-care' },
    ],
  },
  {
    name: 'Jobs',
    href: '#',
    items: [
      { label: 'Apply / Search Jobs', href: '/jobs' },
      { label: 'Carer Assessment Process', href: '/carer-assessment-process' },
    ],
  },
  {
    name: 'About Us',
    href: '#team',
    items: [
      { label: 'Our Story', href: '#about' },
      { label: 'Our Team', href: '#team' },
      { label: 'Careers', href: '#careers' },
      { label: 'Contact', href: '#contact' },
    ],
  },
  {
    name: 'Help & Advice',
    href: '#faq',
    items: [
      { label: 'FAQs', href: '#faq' },
      { label: 'Care Guides', href: '#faq' },
      { label: 'Resources', href: '#faq' },
    ],
  },
];

export default function Header() {
  const { data: session } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);

  const user = session?.user as any;
  const role = user?.role;
  const firstName = user?.name ? user.name.split(' ')[0] : '';

  return (
    <>
      <header id="main-header" style={{ position: 'sticky', top: 0, zIndex: 50 }}>

        {/* ── Top bar ── */}
        <div style={{ background: '#000', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
          <div
            className="header-topbar"
            style={{
              maxWidth: '80rem', margin: '0 auto', padding: '0 1.5rem',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '6rem',
            }}
          >
            {/* Logo */}
            <Link href="/" style={{ display: 'flex', alignItems: 'center', height: '100%', textDecoration: 'none' }}>
              <div style={{
                display: 'flex', alignItems: 'center', gap: '0.5rem',
                border: '2px solid #65B268', borderRadius: '6px', padding: '0.35rem 0.75rem',
              }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#65B268" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  <path d="M9 12l2 2 4-4" />
                </svg>
                <span style={{
                  fontWeight: 800, fontSize: '0.95rem', letterSpacing: '0.06em',
                  color: '#fff', lineHeight: 1.1,
                }}>
                  IMPACT<br />
                  <span style={{ color: '#65B268', fontSize: '0.7rem', fontWeight: 600, letterSpacing: '0.12em' }}>HEALTHCARE</span>
                </span>
              </div>
            </Link>

            {/* Desktop CTAs */}
            <div className="desktop-nav" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
              <a
                href="tel:01234567890"
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', fontWeight: 500, color: '#65B268', textDecoration: 'none', transition: 'opacity 0.2s' }}
                onMouseOver={e => (e.currentTarget.style.opacity = '0.75')}
                onMouseOut={e => (e.currentTarget.style.opacity = '1')}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.36 12 19.79 19.79 0 0 1 1.13 3.2 2 2 0 0 1 3.12 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.09 8.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
                Request a call
              </a>
              <div style={{ width: '1px', height: '1.5rem', background: 'rgba(255,255,255,0.2)' }} />

              {role === 'admin' ? (
                <>
                  <Link
                    href="/admin"
                    style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.45rem 1rem', borderRadius: '8px', background: 'rgba(101,178,104,0.15)', border: '1px solid rgba(101,178,104,0.4)', fontSize: '0.8125rem', fontWeight: 600, color: '#65B268', textDecoration: 'none', transition: 'all 0.2s' }}
                    onMouseOver={e => (e.currentTarget.style.background = 'rgba(101,178,104,0.25)')}
                    onMouseOut={e => (e.currentTarget.style.background = 'rgba(101,178,104,0.15)')}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect width="7" height="9" x="3" y="3" rx="1" /><rect width="7" height="5" x="14" y="3" rx="1" />
                      <rect width="7" height="9" x="14" y="12" rx="1" /><rect width="7" height="5" x="3" y="16" rx="1" />
                    </svg>
                    Admin Panel
                  </Link>
                  <Link href="/api/auth/signout" style={{ fontSize: '0.8125rem', color: 'rgba(255,255,255,0.5)', textDecoration: 'none', transition: 'color 0.2s' }} onMouseOver={e => (e.currentTarget.style.color = '#fff')} onMouseOut={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.5)')}>Sign out</Link>
                </>
              ) : role === 'user' ? (
                <>
                  <Link
                    href="/dashboard"
                    style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.45rem 1rem', borderRadius: '8px', background: 'rgba(101,178,104,0.15)', border: '1px solid rgba(101,178,104,0.4)', fontSize: '0.8125rem', fontWeight: 600, color: '#65B268', textDecoration: 'none', transition: 'all 0.2s' }}
                    onMouseOver={e => (e.currentTarget.style.background = 'rgba(101,178,104,0.25)')}
                    onMouseOut={e => (e.currentTarget.style.background = 'rgba(101,178,104,0.15)')}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="8" r="4" /><path d="M20 21a8 8 0 1 0-16 0" />
                    </svg>
                    {firstName}
                  </Link>
                  <Link href="/api/auth/signout" style={{ fontSize: '0.8125rem', color: 'rgba(255,255,255,0.5)', textDecoration: 'none', transition: 'color 0.2s' }} onMouseOver={e => (e.currentTarget.style.color = '#fff')} onMouseOut={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.5)')}>Sign out</Link>
                </>
              ) : (
                <Link
                  href="/portal"
                  style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.45rem 1.125rem', borderRadius: '8px', background: '#65B268', fontSize: '0.875rem', fontWeight: 600, color: '#0d1f0d', textDecoration: 'none', transition: 'background 0.2s' }}
                  onMouseOver={e => { e.currentTarget.style.background = '#4a9a4d'; e.currentTarget.style.color = '#fff'; }}
                  onMouseOut={e => { e.currentTarget.style.background = '#65B268'; e.currentTarget.style.color = '#0d1f0d'; }}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="8" r="4" /><path d="M20 21a8 8 0 1 0-16 0" />
                  </svg>
                  Sign In / Register
                </Link>
              )}
            </div>

            {/* Mobile hamburger */}
            <button
              className="mobile-menu-btn"
              aria-label="Open menu"
              onClick={() => setMobileOpen(true)}
              style={{ display: 'none', background: 'none', border: 'none', color: '#fff', cursor: 'pointer', padding: '0.5rem' }}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="4" x2="20" y1="6" y2="6" /><line x1="4" x2="20" y1="12" y2="12" /><line x1="4" x2="20" y1="18" y2="18" />
              </svg>
            </button>
          </div>
        </div>

        {/* ── Nav bar ── */}
        <nav className="desktop-nav" style={{ background: '#000', borderTop: '1px solid rgba(255,255,255,0.1)' }} aria-label="Main navigation">
          <div style={{ maxWidth: '80rem', margin: '0 auto', padding: '0 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem', paddingTop: '0.75rem', paddingBottom: '0.75rem' }}>
            {nav.map((item) => (
              <div key={item.name} className="nav-dropdown">
                <button
                  style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '0.5rem 1rem', fontSize: '0.875rem', fontWeight: 500, color: '#65B268', background: 'none', border: 'none', cursor: 'pointer', borderRadius: '6px', transition: 'color 0.2s', whiteSpace: 'nowrap' }}
                  onMouseOver={e => (e.currentTarget.style.color = '#fff')}
                  onMouseOut={e => (e.currentTarget.style.color = '#65B268')}
                >
                  {item.name}
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </button>
                <div className="nav-dropdown-menu">
                  {item.items.map((sub) => (
                    <Link key={sub.label} href={sub.href}>{sub.label}</Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </nav>

        {/* ── Trust bar ── */}
        <div className="desktop-nav" style={{ background: '#000', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ maxWidth: '80rem', margin: '0 auto', padding: '0.5rem 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div className="trust-indicator">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#65B268" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
              <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.8125rem' }}>Rated <strong style={{ color: '#65B268' }}>Good</strong> by CQC</span>
            </div>
            <div className="trust-indicator">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#65B268" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
              </svg>
              <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.8125rem' }}>Receive <strong style={{ color: '#fff' }}>care in 24 hours</strong></span>
            </div>
            <div className="trust-indicator">
              <div className="stars" style={{ gap: '2px' }}>
                {[0,1,2,3,4].map(i => (
                  <svg key={i} width="14" height="14" viewBox="0 0 24 24" fill="#65B268" stroke="#65B268" strokeWidth="1">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                  </svg>
                ))}
              </div>
              <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.8125rem' }}>Rated <strong style={{ color: '#fff' }}>Excellent</strong> on Trustpilot</span>
            </div>
            <div className="trust-indicator">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#65B268" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 10v6M2 10l10-5 10 5-10 5z" /><path d="M6 12v5c3 3 9 3 12 0v-5" />
              </svg>
              <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.8125rem' }}><strong style={{ color: '#fff' }}>Industry leading</strong> carer training</span>
            </div>
          </div>
        </div>

      </header>

      {/* ── Mobile menu ── */}
      <div id="mobile-menu" className={mobileOpen ? 'open' : ''}>
        <div className="mobile-overlay" onClick={() => setMobileOpen(false)} />
        <div className="mobile-panel">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <Link href="/" onClick={() => setMobileOpen(false)} style={{ textDecoration: 'none' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', border: '2px solid #65B268', borderRadius: '6px', padding: '0.3rem 0.6rem' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#65B268" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="M9 12l2 2 4-4" />
                </svg>
                <span style={{ fontWeight: 800, fontSize: '0.85rem', letterSpacing: '0.05em', color: '#1a1a1a', lineHeight: 1.1 }}>
                  IMPACT <span style={{ color: '#65B268' }}>HEALTHCARE</span>
                </span>
              </div>
            </Link>
            <button
              onClick={() => setMobileOpen(false)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--foreground)' }}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 6 6 18" /><path d="m6 6 12 12" />
              </svg>
            </button>
          </div>
          <nav>
            {nav.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                style={{ display: 'block', padding: '0.625rem 0.75rem', borderRadius: '8px', color: 'var(--foreground)', textDecoration: 'none', fontWeight: 500, fontSize: '1rem', transition: 'background 0.15s' }}
                onMouseOver={e => (e.currentTarget.style.background = 'var(--muted)')}
                onMouseOut={e => (e.currentTarget.style.background = 'transparent')}
              >
                {item.name}
              </Link>
            ))}
          </nav>
          <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {role === 'admin' ? (
              <>
                <Link href="/admin" className="btn btn-primary" style={{ justifyContent: 'center' }} onClick={() => setMobileOpen(false)}>Admin Panel</Link>
                <Link href="/api/auth/signout" className="btn btn-outline" style={{ justifyContent: 'center' }}>Sign Out</Link>
              </>
            ) : role === 'user' ? (
              <>
                <Link href="/dashboard" className="btn btn-primary" style={{ justifyContent: 'center' }} onClick={() => setMobileOpen(false)}>My Dashboard</Link>
                <Link href="/api/auth/signout" className="btn btn-outline" style={{ justifyContent: 'center' }}>Sign Out</Link>
              </>
            ) : (
              <>
                <Link href="/portal" className="btn btn-primary" style={{ justifyContent: 'center' }} onClick={() => setMobileOpen(false)}>Sign In / Register</Link>
                <a href="tel:01234567890" className="btn btn-outline" style={{ justifyContent: 'center' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.36 12 19.79 19.79 0 0 1 1.13 3.2 2 2 0 0 1 3.12 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.09 8.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                  01234 567 890
                </a>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
