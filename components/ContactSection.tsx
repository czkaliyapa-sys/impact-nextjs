'use client';

import { useState, FormEvent } from 'react';

export default function ContactSection() {
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus('loading');
    const form = e.currentTarget;
    const data = {
      name: (form.elements.namedItem('name') as HTMLInputElement).value,
      phone: (form.elements.namedItem('phone') as HTMLInputElement).value,
      email: (form.elements.namedItem('email') as HTMLInputElement).value,
      message: (form.elements.namedItem('message') as HTMLTextAreaElement).value,
    };
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        setStatus('success');
        form.reset();
      } else {
        setStatus('error');
      }
    } catch {
      setStatus('error');
    }
  };

  return (
    <section id="contact" style={{ padding: '5rem 0', background: 'var(--secondary)' }}>
      <div style={{ maxWidth: '80rem', margin: '0 auto', padding: '0 1.5rem' }}>

        <div className="section-center">
          <p className="section-label">Get in Touch</p>
          <h2 className="section-title">Ready to Start Your Care Journey?</h2>
          <p className="section-desc">
            Contact us today for a free, no-obligation consultation. Our friendly team is here to answer your questions and help you find the right care solution.
          </p>
        </div>

        {status === 'success' && (
          <div style={{ maxWidth: '40rem', margin: '0 auto 2rem', padding: '1rem 1.5rem', borderRadius: 'var(--radius)', background: '#d4edda', border: '1px solid #c3e6cb', color: '#155724', fontWeight: 500 }}>
            ✓ Thank you! We&apos;ll be in touch within 24 hours.
          </div>
        )}
        {status === 'error' && (
          <div style={{ maxWidth: '40rem', margin: '0 auto 2rem', padding: '1rem 1.5rem', borderRadius: 'var(--radius)', background: '#f8d7da', border: '1px solid #f5c6cb', color: '#721c24', fontWeight: 500 }}>
            Something went wrong. Please try again or call us directly.
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '3rem' }}>

          {/* Contact form */}
          <div className="card" style={{ padding: '2rem' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--foreground)', marginBottom: '0.5rem' }}>Request a Call Back</h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--muted-foreground)', marginBottom: '1.5rem' }}>
              Fill in the form below and we&apos;ll get back to you within 24 hours.
            </p>

            <form onSubmit={handleSubmit}>
              <div
                className="contact-name-phone"
                style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem', marginBottom: '1rem' }}
              >
                <div>
                  <label className="form-label" htmlFor="name">Full Name *</label>
                  <input className="form-input" type="text" id="name" name="name" required placeholder="Jane Smith" />
                </div>
                <div>
                  <label className="form-label" htmlFor="phone">Phone Number *</label>
                  <input className="form-input" type="tel" id="phone" name="phone" required placeholder="01234 567 890" />
                </div>
              </div>
              <div style={{ marginBottom: '1rem' }}>
                <label className="form-label" htmlFor="email">Email Address</label>
                <input className="form-input" type="email" id="email" name="email" placeholder="jane@example.com" />
              </div>
              <div style={{ marginBottom: '1.5rem' }}>
                <label className="form-label" htmlFor="message">How can we help?</label>
                <textarea
                  className="form-input"
                  id="message"
                  name="message"
                  rows={4}
                  style={{ resize: 'none' }}
                  placeholder="Tell us about your care needs…"
                />
              </div>
              <button
                type="submit"
                className="btn btn-primary btn-lg"
                style={{ width: '100%', justifyContent: 'center' }}
                disabled={status === 'loading'}
              >
                {status === 'loading' ? 'Sending…' : 'Request Call Back'}
              </button>
              <p style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)', textAlign: 'center', marginTop: '0.75rem' }}>
                By submitting this form, you agree to our privacy policy.
              </p>
            </form>
          </div>

          {/* Contact info */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

            <div className="card" style={{ padding: '1.5rem' }}>
              <h3 style={{ fontWeight: 600, color: 'var(--foreground)', marginBottom: '1.5rem' }}>Contact Information</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

                {/* Address */}
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                  <div className="icon-circle icon-circle-sm" style={{ flexShrink: 0, marginTop: '2px' }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#65B268" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" />
                    </svg>
                  </div>
                  <div>
                    <p style={{ fontSize: '0.8125rem', fontWeight: 500, color: 'var(--muted-foreground)' }}>Our Office</p>
                    <p style={{ color: 'var(--foreground)' }}>123 Healthcare House, Market Square, Northampton, NN1 2AB</p>
                  </div>
                </div>

                {/* Phone */}
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                  <div className="icon-circle icon-circle-sm" style={{ flexShrink: 0, marginTop: '2px' }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#65B268" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.36 12 19.79 19.79 0 0 1 1.13 3.2 2 2 0 0 1 3.12 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.09 8.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
                    </svg>
                  </div>
                  <div>
                    <p style={{ fontSize: '0.8125rem', fontWeight: 500, color: 'var(--muted-foreground)' }}>Phone</p>
                    <p style={{ color: 'var(--foreground)' }}>01234 567 890</p>
                  </div>
                </div>

                {/* Email */}
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                  <div className="icon-circle icon-circle-sm" style={{ flexShrink: 0, marginTop: '2px' }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#65B268" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect width="20" height="16" x="2" y="4" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                    </svg>
                  </div>
                  <div>
                    <p style={{ fontSize: '0.8125rem', fontWeight: 500, color: 'var(--muted-foreground)' }}>Email</p>
                    <p style={{ color: 'var(--foreground)' }}>care@impacthealthcare.co.uk</p>
                  </div>
                </div>

                {/* Hours */}
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                  <div className="icon-circle icon-circle-sm" style={{ flexShrink: 0, marginTop: '2px' }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#65B268" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
                    </svg>
                  </div>
                  <div>
                    <p style={{ fontSize: '0.8125rem', fontWeight: 500, color: 'var(--muted-foreground)' }}>Office Hours</p>
                    <p style={{ color: 'var(--foreground)' }}>Mon-Fri: 8am–6pm | 24/7 Care Line Available</p>
                  </div>
                </div>

              </div>
            </div>

            {/* Urgent card */}
            <div className="card" style={{ padding: '1.5rem', background: 'rgba(101,178,104,0.05)', borderColor: 'rgba(101,178,104,0.3)' }}>
              <h3 style={{ fontWeight: 600, color: 'var(--foreground)', marginBottom: '0.5rem' }}>Need Urgent Care?</h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--muted-foreground)', marginBottom: '1rem' }}>
                Our care line is available 24 hours a day, 7 days a week for urgent enquiries.
              </p>
              <a href="tel:01234567890" className="btn btn-outline-primary" style={{ display: 'inline-flex', gap: '0.5rem' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.36 12 19.79 19.79 0 0 1 1.13 3.2 2 2 0 0 1 3.12 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.09 8.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
                Call 01234 567 890
              </a>
            </div>

          </div>
        </div>
      </div>

      <style>{`
        @media (min-width: 600px) {
          .contact-name-phone { grid-template-columns: 1fr 1fr !important; }
        }
        @media (min-width: 1024px) {
          #contact > div > div:last-child { grid-template-columns: 1fr 1fr !important; }
        }
      `}</style>
    </section>
  );
}
