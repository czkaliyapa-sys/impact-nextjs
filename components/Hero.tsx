'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

const slides = [
  {
    headline: 'Home care in',
    location: 'Your Area',
    image: 'https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?q=80&w=2078&auto=format&fit=crop',
  },
  {
    headline: 'Home care in',
    location: 'Northampton',
    image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?q=80&w=2070&auto=format&fit=crop',
  },
  {
    headline: 'Home care in',
    location: 'Nationwide',
    image: 'https://images.unsplash.com/photo-1581579438747-1dc8d17bbce4?q=80&w=2070&auto=format&fit=crop',
  },
];

export default function Hero() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const prev = () => setCurrent((c) => (c - 1 + slides.length) % slides.length);
  const next = () => setCurrent((c) => (c + 1) % slides.length);

  return (
    <section id="hero">

      {/* Slides */}
      {slides.map((slide, i) => (
        <div key={i} className={`hero-slide ${i === current ? 'active' : 'inactive'}`}>
          <img
            src={slide.image}
            alt={`${slide.headline} ${slide.location}`}
            loading={i === 0 ? 'eager' : 'lazy'}
          />
          <div className="hero-overlay" />
        </div>
      ))}

      {/* Content */}
      <div
        className="hero-content"
        style={{
          maxWidth: '80rem', margin: '0 auto', padding: '2rem 1.5rem',
          display: 'grid', gridTemplateColumns: '1fr', gap: '2rem',
          alignItems: 'center', minHeight: '550px',
        }}
      >
        <div className="hero-grid" style={{ gap: '2rem', alignItems: 'center' }}>

          {/* Left: Text */}
          <div style={{ color: '#fff' }}>
            {slides.map((slide, i) => (
              <div key={i} className={`hero-text ${i === current ? 'active' : ''}`}>
                <p style={{ fontSize: '1.25rem', fontWeight: 300, marginBottom: '0.5rem' }}>{slide.headline}</p>
                <h1 style={{ fontSize: 'clamp(2.5rem,6vw,4.5rem)', fontWeight: 700, lineHeight: 1.1, letterSpacing: '-0.02em' }}>
                  {slide.location}
                </h1>
                <div style={{ marginTop: '2rem', height: '1px', maxWidth: '28rem', background: 'rgba(255,255,255,0.5)' }} />
              </div>
            ))}

            {/* Trustpilot badge */}
            <div style={{
              marginTop: '2rem', display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
              padding: '0.5rem 1rem', borderRadius: '6px', background: 'rgba(255,255,255,0.1)',
              backdropFilter: 'blur(8px)',
            }}>
              <div className="stars">
                {[0,1,2,3,4].map((i) => (
                  <svg key={i} width="20" height="20" viewBox="0 0 24 24" fill="#65B268" stroke="#65B268" strokeWidth="1">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                  </svg>
                ))}
              </div>
              <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>Rated <strong>Excellent</strong> on Trustpilot</span>
            </div>
          </div>

          {/* Right: Contact card */}
          <div className="hero-card-col" style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <div className="card hero-contact-card" style={{ width: '100%', maxWidth: '26rem', padding: '1.5rem', boxShadow: '0 20px 40px rgba(0,0,0,0.2)' }}>
              <div className="hero-card-grid" style={{ gap: '1rem' }}>

                {/* New customer */}
                <div style={{ textAlign: 'center' }}>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--muted-foreground)', marginBottom: '0.25rem' }}>Lines open at 8:00 AM today</p>
                  <p style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '1rem' }}>New customer</p>
                  <Link href="#contact" className="btn btn-primary btn-lg" style={{ width: '100%', justifyContent: 'center' }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.36 12 19.79 19.79 0 0 1 1.13 3.2 2 2 0 0 1 3.12 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.09 8.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
                    </svg>
                    Request a callback
                  </Link>
                </div>

                {/* Existing customer */}
                <div style={{ textAlign: 'center', borderLeft: '1px solid var(--border)', paddingLeft: '1rem' }}>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--muted-foreground)', marginBottom: '0.25rem' }}>Lines open at 8:30 AM today</p>
                  <p style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '1rem' }}>Existing customer</p>
                  <a href="tel:01234567890" className="btn btn-outline-primary btn-lg" style={{ width: '100%', justifyContent: 'center' }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.36 12 19.79 19.79 0 0 1 1.13 3.2 2 2 0 0 1 3.12 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.09 8.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
                    </svg>
                    01234 567890
                  </a>
                </div>

              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Slide navigation */}
      <div style={{ position: 'absolute', bottom: '2rem', left: '2rem', zIndex: 20, display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <button
          onClick={prev}
          aria-label="Previous slide"
          style={{ padding: '0.5rem', borderRadius: '50%', background: 'rgba(255,255,255,0.2)', border: 'none', color: '#fff', cursor: 'pointer', display: 'flex', transition: 'background 0.2s' }}
          onMouseOver={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.35)')}
          onMouseOut={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.2)')}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={`slide-dot ${i === current ? 'active' : 'inactive'}`}
              aria-label={`Slide ${i + 1}`}
            />
          ))}
        </div>
        <button
          onClick={next}
          aria-label="Next slide"
          style={{ padding: '0.5rem', borderRadius: '50%', background: 'rgba(255,255,255,0.2)', border: 'none', color: '#fff', cursor: 'pointer', display: 'flex', transition: 'background 0.2s' }}
          onMouseOver={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.35)')}
          onMouseOut={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.2)')}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>
      </div>

    </section>
  );
}
