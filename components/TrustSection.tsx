const metrics = [
  {
    icon: 'star',
    value: '4.9/5',
    label: 'Average Rating',
    sub: 'Based on 500+ reviews',
  },
  {
    icon: 'clock',
    value: '15+',
    label: 'Years Experience',
    sub: 'Trusted care since 2010',
  },
  {
    icon: 'shield',
    value: 'CQC',
    label: 'Regulated Care',
    sub: 'Fully inspected & registered',
  },
  {
    icon: 'award',
    value: '100%',
    label: 'Trained Staff',
    sub: 'Qualified care professionals',
  },
];

function MetricIcon({ icon }: { icon: string }) {
  if (icon === 'star') return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#65B268" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
  if (icon === 'clock') return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#65B268" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
    </svg>
  );
  if (icon === 'shield') return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#65B268" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#65B268" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="6" /><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
    </svg>
  );
}

export default function TrustSection() {
  return (
    <section style={{ padding: '4rem 0', background: 'var(--card)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
      <div style={{ maxWidth: '80rem', margin: '0 auto', padding: '0 1.5rem' }}>
        <div
          id="trust-grid"
          style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: '2rem' }}
        >
          {metrics.map((m) => (
            <div key={m.label} style={{ textAlign: 'center' }}>
              <div className="icon-circle icon-circle-lg" style={{ margin: '0 auto 1rem' }}>
                <MetricIcon icon={m.icon} />
              </div>
              <div style={{ fontSize: '1.875rem', fontWeight: 700, color: 'var(--foreground)' }}>{m.value}</div>
              <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--foreground)', marginTop: '0.25rem' }}>{m.label}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)', marginTop: '0.25rem' }}>{m.sub}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
