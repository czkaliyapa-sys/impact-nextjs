'use client';
import Link from 'next/link';

const panels = [
  {
    id: 'home-care',
    heading: 'Home Care Services',
    desc: 'A range of personalised care services delivered in the comfort of your own home.',
    link: { label: 'View all services', href: '#contact' },
    bg: '#fff',
    cards: [
      { title: 'Live-In Care',        desc: 'A dedicated carer lives alongside you, providing round-the-clock support whenever you need it.',                      image: '/images/i1.jpeg', href: '/live-in-care' },
      { title: 'Visiting Care',       desc: 'Regular visits scheduled to suit your routine — from 30 minutes a week to several times a day.',                      image: '/images/i6.jpeg', href: '/visiting-care' },
      { title: 'Respite Care',        desc: 'Short-term, flexible support so your regular carer or family member can take a well-earned break.',                   image: '/images/i3.jpeg', href: '/respite-care' },
      { title: 'After Hospital Care', desc: 'Expert care to help you settle back into your home and rebuild confidence after a hospital stay.',                     image: '/images/i7.jpeg', href: '/hospital-care' },
    ],
  },
  {
    id: 'condition-care',
    heading: 'Condition-led Care',
    desc: 'Specialist care tailored around specific health conditions, delivered by trained professionals.',
    link: { label: 'View all conditions', href: '/dementia-care' },
    bg: '#f5f5f7',
    cards: [
      { title: 'Dementia Care',     desc: "Compassionate, specialist support that promotes independence and dignity for those living with dementia.",            image: '/images/i2.jpeg', href: '/dementia-care' },
      { title: "Parkinson's Care",  desc: "Tailored care plans that help manage the daily challenges of living with Parkinson's disease.",                     image: '/images/i4.jpeg', href: '/parkinsons-care' },
      { title: 'Stroke Recovery',   desc: 'Structured rehabilitation support to help restore confidence and function after a stroke.',                          image: '/images/i5.jpeg', href: '/stroke-care' },
      { title: 'Palliative Care',   desc: 'Sensitive end-of-life care focused on comfort, dignity, and supporting both clients and their families.',            image: '/images/i2.jpeg', href: '/palliative-care' },
    ],
  },
  {
    id: 'everyday-care',
    heading: 'Everyday Care',
    desc: 'Practical, day-to-day support that keeps you independent and living life on your terms.',
    link: { label: 'View all care types', href: '#contact' },
    bg: '#fff',
    cards: [
      { title: 'Companionship Care', desc: 'Regular social support and companionship to reduce isolation and keep you connected to the world around you.',      image: '/images/i1.jpeg', href: '/companionship-care' },
      { title: 'Personal Care',      desc: 'Respectful, discreet help with personal hygiene, dressing, and daily grooming to maintain your dignity.',          image: '/images/i6.jpeg', href: '/personal-care' },
      { title: 'Overnight Care',     desc: 'A carer stays through the night to provide peace of mind and immediate support when it matters most.',             image: '/images/i3.jpeg', href: '/overnight-care' },
      { title: 'Elderly Care',       desc: 'Holistic support for older adults that promotes independence, wellbeing, and a fulfilling life at home.',           image: '/images/i7.jpeg', href: '/elderly-care' },
    ],
  },
];

export default function ServicesSection() {
  return (
    <section id="services" style={{ padding: 0, background: '#f5f5f7' }}>
      {panels.map((panel) => (
        <div key={panel.id} style={{ background: panel.bg, borderBottom: '2px solid #e5e7eb' }}>
          <div style={{ maxWidth: '80rem', margin: '0 auto', padding: '0 1.5rem' }}>
            <div className="svc-outer" style={{ display: 'flex', alignItems: 'stretch', gap: '3rem' }}>

              {/* Left label */}
              <div
                className="svc-left"
                style={{
                  padding: '2.5rem 2rem 2.5rem 0', width: '240px', minWidth: '240px',
                  borderRight: '1px solid #e5e7eb', flexShrink: 0,
                }}
              >
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#1a1a1a', marginBottom: '0.75rem' }}>{panel.heading}</h2>
                <p style={{ fontSize: '0.875rem', color: '#6b7280', lineHeight: 1.65, marginBottom: '1.25rem' }}>{panel.desc}</p>
                <Link
                  href={panel.link.href}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', background: '#65B268', color: '#fff', fontSize: '0.875rem', fontWeight: 600, padding: '0.6rem 1.25rem', borderRadius: '6px', textDecoration: 'none', transition: 'background 0.2s' }}
                  onMouseOver={e => (e.currentTarget.style.background = '#4a9a4d')}
                  onMouseOut={e => (e.currentTarget.style.background = '#65B268')}
                >
                  {panel.link.label}
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
                  </svg>
                </Link>
              </div>

              {/* Cards grid: 4 cards in 2×2 */}
              <div
                className="svc-grid"
                style={{ flex: 1, padding: '2rem 0', display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: '1.25rem', alignItems: 'start' }}
              >
                {panel.cards.map((svc) => (
                  <Link
                    key={svc.title}
                    href={svc.href}
                    className="svc-card"
                    style={{ textDecoration: 'none' }}
                  >
                    <div style={{ height: '140px', overflow: 'hidden' }}>
                      <img
                        src={svc.image}
                        alt={svc.title}
                        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', transition: 'transform 0.3s' }}
                        loading="lazy"
                      />
                    </div>
                    <div style={{ padding: '0.875rem 1rem' }}>
                      <h3 style={{ fontSize: '0.9375rem', fontWeight: 700, color: '#65B268', marginBottom: '0.35rem' }}>{svc.title}</h3>
                      <p style={{ fontSize: '0.8125rem', color: '#6b7280', lineHeight: 1.55 }}>{svc.desc}</p>
                    </div>
                  </Link>
                ))}
              </div>

            </div>
          </div>
        </div>
      ))}
    </section>
  );
}
