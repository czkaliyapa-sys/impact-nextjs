import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getServicePage, getAllServiceSlugs } from '@/lib/service-pages';

export async function generateStaticParams() {
  return getAllServiceSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const page = getServicePage(params.slug);
  if (!page) return {};
  return {
    title: `${page.title} | Impact Healthcare`,
    description: page.intro,
  };
}

export default function ServicePage({ params }: { params: { slug: string } }) {
  const page = getServicePage(params.slug);
  if (!page) notFound();

  return (
    <>
      {/* Hero Banner */}
      <section style={{ background: 'linear-gradient(135deg,#111827 0%,#1a3a1a 100%)', padding: '4rem 1.5rem', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, backgroundImage: `url(${page.image})`, backgroundSize: 'cover', backgroundPosition: 'center', opacity: 0.15 }} />
        <div style={{ maxWidth: '80rem', margin: '0 auto', position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
            <Link href="/" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none', fontSize: '0.875rem' }}>Home</Link>
            <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.875rem' }}>/</span>
            <span style={{ color: '#65B268', fontSize: '0.875rem' }}>{page.category}</span>
            <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.875rem' }}>/</span>
            <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.875rem' }}>{page.title}</span>
          </div>
          <h1 style={{ fontSize: 'clamp(2rem,5vw,3.5rem)', fontWeight: 700, color: '#fff', lineHeight: 1.1, marginBottom: '1.25rem' }}>{page.title}</h1>
          <p style={{ fontSize: '1.125rem', color: 'rgba(255,255,255,0.75)', maxWidth: '48rem', lineHeight: 1.7 }}>{page.intro}</p>
          <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem', flexWrap: 'wrap' }}>
            <Link href="/#contact" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.75rem', background: '#65B268', color: '#0d1f0d', borderRadius: '8px', fontWeight: 700, textDecoration: 'none', fontSize: '0.9375rem' }}>
              Request a Free Assessment
            </Link>
            <a href="tel:01234567890" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.75rem', background: 'rgba(255,255,255,0.1)', color: '#fff', borderRadius: '8px', fontWeight: 600, textDecoration: 'none', fontSize: '0.9375rem', border: '1px solid rgba(255,255,255,0.2)' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.36 12 19.79 19.79 0 0 1 1.13 3.2 2 2 0 0 1 3.12 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.09 8.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
              Call Us Now
            </a>
          </div>
        </div>
      </section>

      {/* Content */}
      <section style={{ padding: '4rem 1.5rem', background: 'var(--background)' }}>
        <div style={{ maxWidth: '80rem', margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr', gap: '3rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '3rem' }} className="service-content-grid">

            {/* Main content */}
            <div>
              <h2 style={{ fontSize: 'clamp(1.5rem,3vw,2rem)', fontWeight: 700, color: 'var(--foreground)', marginBottom: '1.25rem' }}>About {page.title}</h2>
              <p style={{ fontSize: '1.0625rem', color: 'var(--muted-foreground)', lineHeight: 1.8, marginBottom: '2.5rem' }}>{page.description}</p>

              {/* What it includes */}
              <div style={{ background: 'var(--primary-light)', borderRadius: '12px', padding: '2rem', marginBottom: '2.5rem', border: '1px solid var(--border)' }}>
                <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--foreground)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                  <span style={{ width: '2rem', height: '2rem', background: '#65B268', borderRadius: '50%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m9 11 3 3L22 4"/></svg>
                  </span>
                  What&apos;s Included
                </h3>
                <ul style={{ listStyle: 'none', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: '0.625rem' }}>
                  {page.whatItIncludes.map((item) => (
                    <li key={item} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', fontSize: '0.9375rem', color: 'var(--foreground)' }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#65B268" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: '2px' }}><path d="m9 11 3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Who is it for */}
              <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '12px', padding: '2rem' }}>
                <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--foreground)', marginBottom: '1rem' }}>Who Is This For?</h3>
                <p style={{ fontSize: '1rem', color: 'var(--muted-foreground)', lineHeight: 1.75 }}>{page.whoIsItFor}</p>
              </div>
            </div>

          </div>

          {/* Related links */}
          <div>
            <h3 style={{ fontSize: '0.75rem', fontWeight: 700, color: '#65B268', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Related Services</h3>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              {page.relatedLinks.map((link) => (
                <Link key={link.href} href={link.href} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', padding: '0.5rem 1.125rem', background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '0.875rem', fontWeight: 500, color: 'var(--foreground)', textDecoration: 'none' }}>
                  {link.label}
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#65B268" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section style={{ padding: '4rem 1.5rem', background: '#111827' }}>
        <div style={{ maxWidth: '48rem', margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontSize: 'clamp(1.5rem,3vw,2rem)', fontWeight: 700, color: '#fff', marginBottom: '1rem' }}>Ready to get started with {page.title}?</h2>
          <p style={{ fontSize: '1.0625rem', color: 'rgba(255,255,255,0.65)', marginBottom: '2rem', lineHeight: 1.7 }}>
            Contact our friendly team today for a free, no-obligation consultation. We&apos;ll help you find the right care solution.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/#contact" style={{ padding: '0.75rem 2rem', background: '#65B268', color: '#0d1f0d', borderRadius: '8px', fontWeight: 700, textDecoration: 'none', fontSize: '1rem' }}>
              Request a Callback
            </Link>
            <a href="tel:01234567890" style={{ padding: '0.75rem 2rem', background: 'transparent', color: '#fff', borderRadius: '8px', fontWeight: 600, textDecoration: 'none', fontSize: '1rem', border: '1px solid rgba(255,255,255,0.3)' }}>
              01234 567 890
            </a>
          </div>
        </div>
      </section>

      <style>{`
        @media (min-width: 1024px) {
          .service-content-grid { grid-template-columns: 2fr 1fr !important; }
        }
      `}</style>
    </>
  );
}
