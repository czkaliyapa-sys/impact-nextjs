const domains = ['Safe', 'Effective', 'Caring', 'Responsive', 'Well-led'];

export default function CQCSection() {
  return (
    <section id="cqc" style={{ padding: '5rem 0', background: 'var(--secondary)' }}>
      <div style={{ maxWidth: '80rem', margin: '0 auto', padding: '0 1.5rem' }}>
        <div id="cqc-grid" style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '3rem', alignItems: 'center' }}>

          {/* Left: Content */}
          <div>
            <p className="section-label">Our Regulator</p>
            <h2 style={{ fontSize: 'clamp(1.75rem,4vw,2.5rem)', fontWeight: 700, color: 'var(--foreground)', marginBottom: '1.25rem', lineHeight: 1.2 }}>
              Rated <span style={{ color: 'var(--primary)' }}>Good</span> by the Care Quality Commission
            </h2>
            <p style={{ fontSize: '1.0625rem', color: 'var(--muted-foreground)', marginBottom: '2rem', lineHeight: 1.7 }}>
              The CQC independently inspects and rates all care providers in England. Being rated <strong>Good</strong> across all five inspection categories — safe, effective, caring, responsive, and well-led — means you can be confident in the quality of care we provide.
            </p>

            {/* Five domains */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(140px,1fr))', gap: '0.75rem', marginBottom: '2rem' }}>
              {domains.map((d) => (
                <div
                  key={d}
                  style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 0.75rem', background: 'var(--primary-muted)', borderRadius: '8px', border: '1px solid var(--border)' }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#65B268" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <path d="m9 11 3 3L22 4" />
                  </svg>
                  <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--foreground)' }}>{d}</span>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary)', marginLeft: 'auto' }}>Good</span>
                </div>
              ))}
            </div>

            <a
              href="https://www.cqc.org.uk"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline"
              style={{ display: 'inline-flex', gap: '0.5rem' }}
            >
              View our CQC report
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 3h6v6" />
                <path d="M10 14 21 3" />
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
              </svg>
            </a>
          </div>

          {/* Right: CQC badge card */}
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <div className="card" style={{ maxWidth: '22rem', width: '100%', padding: '2rem', boxShadow: '0 12px 32px rgba(0,0,0,0.1)', textAlign: 'center' }}>
              <img
                src="/images/CQC-Good.png"
                alt="CQC Rated Good"
                style={{ height: '10rem', width: 'auto', maxWidth: '100%', objectFit: 'contain', margin: '0 auto 1.5rem', display: 'block' }}
              />
              <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.25rem' }}>
                <p style={{ fontSize: '0.8125rem', color: 'var(--muted-foreground)', marginBottom: '0.25rem' }}>Provider</p>
                <p style={{ fontWeight: 700, color: 'var(--foreground)', marginBottom: '1rem' }}>Impact Healthcare</p>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'var(--primary-muted)', padding: '0.4rem 1rem', borderRadius: '9999px', border: '1px solid var(--border)', marginBottom: '1rem' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--primary)', display: 'inline-block' }} />
                  <span style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--primary)' }}>Overall Rating: Good</span>
                </div>
                <p style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)' }}>Last inspection: 15 March 2025</p>
              </div>
            </div>
          </div>

        </div>
      </div>

      <style>{`
        @media (min-width: 1024px) {
          #cqc-grid { grid-template-columns: 1fr 1fr !important; }
        }
      `}</style>
    </section>
  );
}
