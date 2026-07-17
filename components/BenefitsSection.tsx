const benefits = [
  {
    icon: 'handshake',
    title: 'Personalised Care Plans',
    desc: 'Every individual is unique. We create bespoke care plans that adapt to your specific needs, preferences, and lifestyle goals.',
  },
  {
    icon: 'grad',
    title: 'Qualified & Trained Staff',
    desc: 'Our carers undergo rigorous training and continuous professional development to ensure the highest standards of care.',
  },
  {
    icon: 'calendar',
    title: 'Flexible Scheduling',
    desc: 'From one-off visits to round-the-clock care, we offer flexible arrangements that work around your life and routines.',
  },
  {
    icon: 'users',
    title: 'Consistent Care Team',
    desc: 'Build meaningful relationships with carers who understand you. We prioritise continuity so you always see familiar faces.',
  },
];

function BenefitIcon({ name }: { name: string }) {
  if (name === 'handshake') return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#65B268" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m11 17 2 2a1 1 0 1 0 3-3" />
      <path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4" />
      <path d="m21 3 1 11h-2" />
      <path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3" />
      <path d="M3 4h8" />
    </svg>
  );
  if (name === 'grad') return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#65B268" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
      <path d="M6 12v5c3 3 9 3 12 0v-5" />
    </svg>
  );
  if (name === 'calendar') return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#65B268" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
      <line x1="16" x2="16" y1="2" y2="6" />
      <line x1="8" x2="8" y1="2" y2="6" />
      <line x1="3" x2="21" y1="10" y2="10" />
      <path d="m9 16 2 2 4-4" />
    </svg>
  );
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#65B268" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

export default function BenefitsSection() {
  return (
    <section id="about" style={{ padding: '5rem 0', background: 'var(--secondary)' }}>
      <div style={{ maxWidth: '80rem', margin: '0 auto', padding: '0 1.5rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '3rem' }}>

          {/* Left column */}
          <div>
            <p className="section-label">Why Choose Us</p>
            <h2 className="section-title">Care That Makes a Real Difference</h2>
            <p className="section-desc">
              At Impact Healthcare, we go beyond basic care. Our mission is to enhance quality of life, promote independence, and bring peace of mind to families across the community.
            </p>
            <div style={{ marginTop: '2.5rem', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              {benefits.slice(0, 2).map((b) => (
                <div key={b.title} style={{ display: 'flex', gap: '1rem' }}>
                  <div className="icon-circle icon-circle-sm" style={{ flexShrink: 0, marginTop: '2px' }}>
                    <BenefitIcon name={b.icon} />
                  </div>
                  <div>
                    <h3 style={{ fontWeight: 600, color: 'var(--foreground)' }}>{b.title}</h3>
                    <p style={{ marginTop: '0.25rem', fontSize: '0.875rem', color: 'var(--muted-foreground)' }}>{b.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right column */}
          <div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              {benefits.slice(2).map((b) => (
                <div key={b.title} style={{ display: 'flex', gap: '1rem' }}>
                  <div className="icon-circle icon-circle-sm" style={{ flexShrink: 0, marginTop: '2px' }}>
                    <BenefitIcon name={b.icon} />
                  </div>
                  <div>
                    <h3 style={{ fontWeight: 600, color: 'var(--foreground)' }}>{b.title}</h3>
                    <p style={{ marginTop: '0.25rem', fontSize: '0.875rem', color: 'var(--muted-foreground)' }}>{b.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            {/* Quote */}
            <div className="card" style={{ marginTop: '3rem', padding: '1.5rem', borderRadius: '1rem' }}>
              <p style={{ fontSize: '1.0625rem', fontWeight: 500, color: 'var(--foreground)', lineHeight: 1.6 }}>
                &ldquo;Our promise is simple: to provide care that we would want for our own family members.&rdquo;
              </p>
              <p style={{ marginTop: '1rem', fontSize: '0.875rem', color: 'var(--muted-foreground)' }}>
                — Sarah Mitchell, Founder &amp; Care Director
              </p>
            </div>
          </div>

        </div>
      </div>

      <style>{`
        @media (min-width: 1024px) {
          #about > div > div { grid-template-columns: 1fr 1fr !important; gap: 5rem !important; }
        }
      `}</style>
    </section>
  );
}
