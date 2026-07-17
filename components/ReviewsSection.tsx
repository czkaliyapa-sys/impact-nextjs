const reviews = [
  {
    name: 'Margaret H.',
    location: 'Northampton',
    rating: 5,
    date: 'January 2026',
    text: 'The care my mother receives from Impact Healthcare has been outstanding. The carers are not only professional but genuinely caring. They have become like family to us.',
  },
  {
    name: 'David R.',
    location: 'Milton Keynes',
    rating: 5,
    date: 'December 2025',
    text: 'After my stroke, I was worried about maintaining my independence. Impact Healthcare has given me the confidence to live at home with the support I need. Highly recommended.',
  },
  {
    name: 'Susan & Peter T.',
    location: 'Wellingborough',
    rating: 5,
    date: 'November 2025',
    text: 'Finding the right care for our father with dementia was challenging. Impact Healthcare understood his needs from day one. Their specialist dementia care has been exceptional.',
  },
];

export default function ReviewsSection() {
  return (
    <section id="reviews" style={{ padding: '5rem 0', background: 'var(--secondary)' }}>
      <div style={{ maxWidth: '80rem', margin: '0 auto', padding: '0 1.5rem' }}>

        <div className="section-center">
          <p className="section-label">Testimonials</p>
          <h2 className="section-title">What Our Families Say</h2>
          <p className="section-desc">
            Don&apos;t just take our word for it. Here&apos;s what the families we support have to say about their experience with Impact Healthcare.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: '2rem' }}>
          {reviews.map((r) => (
            <div key={r.name} className="card review-card" style={{ padding: '1.5rem' }}>
              {/* Quote icon */}
              <svg
                width="32" height="32" viewBox="0 0 24 24"
                fill="rgba(101,178,104,0.3)" stroke="rgba(101,178,104,0.3)" strokeWidth="0"
                style={{ marginBottom: '1rem' }}
              >
                <path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z" />
                <path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z" />
              </svg>

              {/* Stars */}
              <div className="stars" style={{ marginBottom: '1rem' }}>
                {Array.from({ length: r.rating }).map((_, i) => (
                  <svg key={i} width="16" height="16" viewBox="0 0 24 24" fill="#65B268" stroke="#65B268" strokeWidth="1">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                  </svg>
                ))}
              </div>

              <p style={{ color: 'var(--muted-foreground)', lineHeight: 1.7, marginBottom: '1.5rem' }}>
                &ldquo;{r.text}&rdquo;
              </p>

              <div style={{ paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
                <p style={{ fontWeight: 600, color: 'var(--foreground)' }}>{r.name}</p>
                <p style={{ fontSize: '0.875rem', color: 'var(--muted-foreground)' }}>{r.location} &bull; {r.date}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Overall rating badge */}
        <div style={{ textAlign: 'center', marginTop: '3rem' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1.25rem', borderRadius: '9999px', background: 'var(--card)', border: '1px solid var(--border)' }}>
            <div className="stars">
              {[0,1,2,3,4].map((i) => (
                <svg key={i} width="16" height="16" viewBox="0 0 24 24" fill="#65B268" stroke="#65B268" strokeWidth="1">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
              ))}
            </div>
            <span style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--foreground)' }}>4.9 out of 5 based on 500+ reviews</span>
          </div>
        </div>

      </div>
    </section>
  );
}
