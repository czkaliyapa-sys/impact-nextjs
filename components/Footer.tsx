'use client';
import Link from 'next/link';

const links: Record<string, { label: string; href: string }[]> = {
  Services: [
    { label: 'Live-In Care', href: '/live-in-care' },
    { label: 'Visiting Care', href: '/visiting-care' },
    { label: 'Hospital Care', href: '/hospital-care' },
    { label: 'Dementia Care', href: '/dementia-care' },
    { label: 'Respite Care', href: '/respite-care' },
  ],
  Company: [
    { label: 'About Us', href: '#about' },
    { label: 'Our Team', href: '#team' },
    { label: 'Careers', href: '#' },
    { label: 'News & Blog', href: '#' },
    { label: 'Contact', href: '#contact' },
  ],
  Resources: [
    { label: 'FAQs', href: '#faq' },
    { label: 'Care Guides', href: '#' },
    { label: 'Funding Options', href: '#' },
    { label: 'Reviews', href: '#reviews' },
    { label: 'CQC Report', href: '#' },
  ],
  Legal: [
    { label: 'Privacy Policy', href: '#' },
    { label: 'Terms of Service', href: '#' },
    { label: 'Cookie Policy', href: '#' },
    { label: 'Complaints Procedure', href: '#' },
  ],
};

const socials = [
  {
    name: 'Facebook',
    path: 'M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z',
  },
  {
    name: 'Twitter',
    path: 'M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z',
  },
  {
    name: 'LinkedIn',
    path: 'M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z M4 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  },
  {
    name: 'Instagram',
    path: 'M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37zm1.5-4.87h.01 M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2z',
  },
];

export default function Footer() {
  return (
    <footer>
      <div style={{ maxWidth: '80rem', margin: '0 auto', padding: '4rem 1.5rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: '2rem' }}>

          {/* Brand column */}
          <div style={{ gridColumn: 'span 2' }}>
            {/* Logo text */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', border: '2px solid #65B268', borderRadius: '6px', padding: '0.35rem 0.75rem' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#65B268" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  <path d="M9 12l2 2 4-4" />
                </svg>
                <span style={{ fontWeight: 800, fontSize: '0.9rem', letterSpacing: '0.06em', color: '#fff', lineHeight: 1.1 }}>
                  IMPACT <span style={{ color: '#65B268', fontSize: '0.7rem', fontWeight: 600, letterSpacing: '0.12em' }}>HEALTHCARE</span>
                </span>
              </div>
            </div>

            <p style={{ fontSize: '0.875rem', color: 'rgba(255,255,255,0.65)', maxWidth: '20rem', lineHeight: 1.7 }}>
              Providing compassionate, professional home care services to help you and your loved ones live independently with dignity.
            </p>

            {/* CQC badge */}
            <div style={{ marginTop: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
              <img src="/images/CQC-Good.png" alt="CQC Rated Good" style={{ height: '3.5rem', width: 'auto', objectFit: 'contain' }} />
              <div>
                <p style={{ fontSize: '0.75rem', fontWeight: 700, color: '#fff', marginBottom: '0.1rem' }}>CQC Overall Rating</p>
                <p style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.6)' }}>
                  Rated <strong style={{ color: '#65B268' }}>Good</strong> — last inspected 15 March 2025
                </p>
              </div>
            </div>

            {/* Social links */}
            <div style={{ display: 'flex', gap: '1rem', marginTop: '1.25rem' }}>
              {socials.map((s) => (
                <a
                  key={s.name}
                  href="#"
                  aria-label={s.name}
                  style={{ color: 'rgba(255,255,255,0.6)', transition: 'color 0.2s' }}
                  onMouseOver={e => (e.currentTarget.style.color = '#fff')}
                  onMouseOut={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.6)')}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d={s.path} />
                  </svg>
                </a>
              ))}
            </div>
          </div>

          {/* Nav columns */}
          {Object.entries(links).map(([heading, items]) => (
            <div key={heading}>
              <h3>{heading}</h3>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {items.map((item) => (
                  <li key={item.label}>
                    <Link href={item.href} style={{ fontSize: '0.875rem' }}>{item.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

        </div>

        {/* Bottom bar */}
        <div style={{ marginTop: '3rem', paddingTop: '2rem', borderTop: '1px solid rgba(255,255,255,0.1)', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
          <p style={{ fontSize: '0.875rem', color: 'rgba(255,255,255,0.5)' }}>
            &copy; {new Date().getFullYear()} Impact Healthcare. All rights reserved.
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
            <p style={{ fontSize: '0.875rem', color: 'rgba(255,255,255,0.55)', margin: 0 }}>
              Designed by{' '}
              <a
                href="https://apps.xtrapush.space"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  fontSize: '0.98rem',
                  fontWeight: 700,
                  letterSpacing: 'normal',
                  color: '#65B268',
                  textDecoration: 'none',
                  transition: 'color 0.2s ease'
                }}
                onMouseOver={e => (e.currentTarget.style.color = '#8BD48E')}
                onMouseOut={e => (e.currentTarget.style.color = '#65B268')}
              >
                Xtrapush
              </a>
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
              <img src="/images/CQC-Good.png" alt="CQC Rated Good" style={{ height: '1.75rem', width: 'auto', objectFit: 'contain', opacity: 0.7 }} />
              <span style={{ fontSize: '0.8125rem', color: 'rgba(255,255,255,0.5)' }}>
                CQC Regulated &amp; Rated <strong style={{ color: 'rgba(255,255,255,0.75)' }}>Good</strong>
              </span>
            </div>
            <Link
              href="/portal"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.8125rem', color: 'rgba(255,255,255,0.35)', textDecoration: 'none', transition: 'color 0.2s' }}
              onMouseOver={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.7)')}
              onMouseOut={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.35)')}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="8" r="4" /><path d="M20 21a8 8 0 1 0-16 0" />
              </svg>
              My Portal
            </Link>
          </div>
        </div>
      </div>

      <style>{`
        @media (min-width: 768px) {
          footer > div > div:first-child { grid-template-columns: 2fr 1fr 1fr 1fr 1fr !important; }
          footer > div > div:first-child > div:first-child { grid-column: span 1 !important; }
        }
      `}</style>
    </footer>
  );
}
