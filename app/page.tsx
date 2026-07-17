export const dynamic = 'force-dynamic';
import Hero from '@/components/Hero';
import TrustSection from '@/components/TrustSection';
import ServicesSection from '@/components/ServicesSection';
import BenefitsSection from '@/components/BenefitsSection';
import CQCSection from '@/components/CQCSection';
import ReviewsSection from '@/components/ReviewsSection';
import FAQSection from '@/components/FAQSection';
import ContactSection from '@/components/ContactSection';

const teamMembers = [
  {
    name: 'Sarah Mitchell',
    role: 'Founder & Care Director',
    initials: 'SM',
    bio: 'With over 20 years in healthcare, Sarah founded Impact Healthcare to provide the compassionate care every family deserves.',
  },
  {
    name: 'James Thompson',
    role: 'Operations Manager',
    initials: 'JT',
    bio: 'James ensures our care services run smoothly, coordinating our team to deliver consistent, high-quality support.',
  },
  {
    name: 'Emma Williams',
    role: 'Senior Care Coordinator',
    initials: 'EW',
    bio: 'Emma works closely with families to create personalised care plans that truly meet individual needs and preferences.',
  },
  {
    name: 'Dr. Michael Chen',
    role: 'Clinical Advisor',
    initials: 'MC',
    bio: 'Dr. Chen provides clinical oversight and ensures our specialist care programmes meet the highest medical standards.',
  },
];

export default function HomePage() {
  return (
    <>
      <Hero />
      <TrustSection />
      <ServicesSection />
      <BenefitsSection />
      <CQCSection />

      {/* Team Section — inline */}
      <section id="team" style={{ padding: '5rem 0', background: 'var(--background)' }}>
        <div style={{ maxWidth: '80rem', margin: '0 auto', padding: '0 1.5rem' }}>
          <div className="section-center">
            <p className="section-label">Our Team</p>
            <h2 className="section-title">Meet the People Behind Your Care</h2>
            <p className="section-desc">
              Our leadership team brings decades of combined experience in healthcare, united by a shared commitment to exceptional care.
            </p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: '2rem' }}>
            {teamMembers.map((member) => (
              <div key={member.name} className="team-card" style={{ textAlign: 'center' }}>
                <div className="team-avatar">{member.initials}</div>
                <h3 style={{ fontWeight: 600, color: 'var(--foreground)' }}>{member.name}</h3>
                <p style={{ fontSize: '0.875rem', color: 'var(--primary)', fontWeight: 500, marginTop: '0.25rem' }}>{member.role}</p>
                <p style={{ fontSize: '0.875rem', color: 'var(--muted-foreground)', marginTop: '0.75rem', lineHeight: 1.6 }}>{member.bio}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ReviewsSection />
      <FAQSection />
      <ContactSection />
    </>
  );
}
