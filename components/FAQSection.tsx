'use client';

import { useState } from 'react';

const faqs = [
  {
    q: 'How quickly can care services begin?',
    a: "We understand that care needs can arise urgently. In many cases, we can arrange care within 24-48 hours. We'll conduct an initial assessment to understand your needs and create a personalised care plan before services begin.",
  },
  {
    q: 'What qualifications do your carers have?',
    a: 'All our carers hold relevant care qualifications and undergo comprehensive background checks. They receive ongoing training in areas including first aid, medication management, moving and handling, and specialist conditions like dementia. Many of our carers have additional qualifications in nursing or healthcare.',
  },
  {
    q: 'Can I choose my carer?',
    a: "Absolutely. We carefully match carers to clients based on personality, interests, and care requirements. If for any reason you feel the match isn't right, we'll work with you to find a more suitable carer. Your comfort and peace of mind are our priority.",
  },
  {
    q: 'What are your costs and payment options?',
    a: 'Care costs vary depending on the type and level of support required. We provide transparent pricing with no hidden fees. We can also help you navigate funding options, including local authority funding, NHS Continuing Healthcare, and attendance allowance. Contact us for a free, no-obligation assessment.',
  },
  {
    q: 'Are your services regulated?',
    a: 'Yes, Impact Healthcare is fully registered with and regulated by the Care Quality Commission (CQC). We undergo regular inspections to ensure we meet high standards of safety, effectiveness, and quality of care. You can view our latest inspection report on the CQC website.',
  },
  {
    q: 'What happens if my regular carer is unavailable?',
    a: 'We understand the importance of continuity in care. If your regular carer is unavailable, we ensure a thoroughly briefed replacement carer who is familiar with your care plan. We always aim to introduce you to any new carers before they begin providing care.',
  },
];

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggle = (i: number) => {
    setOpenIndex(openIndex === i ? null : i);
  };

  return (
    <section id="faq" style={{ padding: '5rem 0', background: 'var(--background)' }}>
      <div style={{ maxWidth: '56rem', margin: '0 auto', padding: '0 1.5rem' }}>

        <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
          <p className="section-label">FAQs</p>
          <h2 className="section-title">Frequently Asked Questions</h2>
          <p className="section-desc">
            Have questions? We have answers. If you can&apos;t find what you&apos;re looking for, please don&apos;t hesitate to contact us.
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {faqs.map((faq, i) => {
            const isOpen = openIndex === i;
            return (
              <div key={i} className="faq-item">
                <button
                  className="faq-trigger"
                  aria-expanded={isOpen}
                  onClick={() => toggle(i)}
                >
                  {faq.q}
                  <svg
                    className={`faq-chevron${isOpen ? ' open' : ''}`}
                    width="20" height="20" viewBox="0 0 24 24"
                    fill="none" stroke="currentColor" strokeWidth="2"
                    strokeLinecap="round" strokeLinejoin="round"
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </button>
                <div className={`faq-content${isOpen ? ' open' : ''}`}>
                  {faq.a}
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
