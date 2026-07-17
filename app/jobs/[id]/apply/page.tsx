'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';

const STEPS = ['Personal Details', 'Experience & Availability', 'Documents', 'Review & Submit'];

interface FormData {
  first_name: string; last_name: string; email: string; phone: string;
  postcode: string; address: string; right_to_work: string; ni_number: string;
  experience: string; current_position: string; preferred_hours: string; driver: string;
  availability: string[]; compliance: string[];
  cover_letter: string; how_heard: string; earliest_start: string;
  cv_url: string;
}

const initial: FormData = {
  first_name: '', last_name: '', email: '', phone: '',
  postcode: '', address: '', right_to_work: '', ni_number: '',
  experience: '', current_position: '', preferred_hours: '', driver: '',
  availability: [], compliance: [],
  cover_letter: '', how_heard: '', earliest_start: '',
  cv_url: '',
};

export default function ApplyPage() {
  const params = useParams();
  const jobId = params.id as string;

  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormData>(initial);
  const [errors, setErrors] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ ref_number: string } | null>(null);
  const [cvFile, setCvFile] = useState<File | null>(null);

  function setField(key: keyof FormData, value: string) {
    setForm(prev => ({ ...prev, [key]: value }));
  }

  function toggleArray(key: 'availability' | 'compliance', value: string) {
    setForm(prev => {
      const arr = prev[key];
      return { ...prev, [key]: arr.includes(value) ? arr.filter(x => x !== value) : [...arr, value] };
    });
  }

  function validateStep(s: number): string[] {
    const errs: string[] = [];
    if (s === 0) {
      if (!form.first_name) errs.push('First name is required.');
      if (!form.last_name) errs.push('Last name is required.');
      if (!form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.push('A valid email address is required.');
      if (!form.phone) errs.push('Phone number is required.');
      if (!form.postcode) errs.push('Postcode is required.');
      if (!form.right_to_work) errs.push('Right to work status is required.');
    }
    if (s === 1) {
      if (!form.experience) errs.push('Experience level is required.');
      if (!form.preferred_hours) errs.push('Preferred hours is required.');
      if (!form.driver) errs.push('Driver status is required.');
    }
    return errs;
  }

  function next() {
    const errs = validateStep(step);
    if (errs.length) { setErrors(errs); return; }
    setErrors([]);
    setStep(s => s + 1);
  }
  function back() { setErrors([]); setStep(s => s - 1); }

  async function submit() {
    const errs = validateStep(step);
    if (errs.length) { setErrors(errs); return; }
    setSubmitting(true);
    setErrors([]);

    try {
      const body = {
        job_id: jobId,
        ...form,
        availability: form.availability.join(','),
        compliance: form.compliance.join(','),
      };
      const res = await fetch('/api/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (data.success) {
        setResult({ ref_number: data.ref_number });
      } else {
        setErrors([data.error || 'Submission failed. Please try again.']);
      }
    } catch {
      setErrors(['Network error. Please try again.']);
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return (
      <>
        <style>{styles}</style>
        <div className="apply-body">
          <div className="container">
            <div className="confirm-screen">
              <div className="confirm-icon">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="m9 11 3 3L22 4"/></svg>
              </div>
              <h2>Application Submitted!</h2>
              <p>Thank you for applying to Impact Healthcare. We&apos;ve received your application and will be in touch within <strong>3–5 working days</strong>.</p>
              <div className="ref-number">{result.ref_number}</div>
              <div className="next-steps-box">
                <h4>What Happens Next</h4>
                <ul className="next-steps-list">
                  {[
                    'Our recruitment team will review your application and check it against the role requirements.',
                    "If you're shortlisted, we'll contact you by phone or email to arrange a brief telephone interview.",
                    'Successful candidates will be invited for a face-to-face interview at our branch office.',
                    'An offer will be made subject to satisfactory DBS check, references, and right to work verification.',
                  ].map((text, i) => (
                    <li key={i} className="next-step-li">
                      <span className="next-step-num">{i + 1}</span>
                      <p>{text}</p>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="confirm-actions">
                <Link href="/jobs" className="btn btn-outline">Browse More Jobs</Link>
                <Link href="/" className="btn btn-primary">Go to Homepage</Link>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{styles}</style>
      <section className="apply-hero">
        <div className="container">
          <div className="apply-hero-job">
            <div className="apply-hero-logo">IH</div>
            <div>
              <h1 className="apply-hero-title">Apply for Role</h1>
              <p className="apply-hero-sub">Impact Healthcare</p>
            </div>
          </div>
        </div>
      </section>

      {/* Progress */}
      <div className="apply-progress-section">
        <div className="container">
          <div className="apply-steps-row">
            <div className="apply-progress-track">
              <div className="apply-progress-fill" style={{ width: `${(step / (STEPS.length - 1)) * 100}%` }} />
            </div>
            {STEPS.map((label, i) => (
              <div key={i} className={`apply-step-node${i <= step ? ' active' : ''}`}>
                <div className="step-dot">{i + 1}</div>
                <span className="step-node-label">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="apply-body">
        <div className="container">
          {errors.length > 0 && (
            <div className="error-banner">
              <strong>Please fix the following:</strong>
              <ul>{errors.map((e, i) => <li key={i}>{e}</li>)}</ul>
            </div>
          )}

          {/* Step 0: Personal */}
          {step === 0 && (
            <div className="step-panel">
              <div className="step-heading"><h2>Personal Information</h2><p>Tell us about yourself so we can get in touch.</p></div>
              <div className="form-row">
                <div className="form-group"><label>First Name <span className="req-star">*</span></label><input type="text" value={form.first_name} onChange={e => setField('first_name', e.target.value)} placeholder="Jane" autoComplete="given-name" /></div>
                <div className="form-group"><label>Last Name <span className="req-star">*</span></label><input type="text" value={form.last_name} onChange={e => setField('last_name', e.target.value)} placeholder="Smith" autoComplete="family-name" /></div>
              </div>
              <div className="form-row">
                <div className="form-group"><label>Email Address <span className="req-star">*</span></label><input type="email" value={form.email} onChange={e => setField('email', e.target.value)} placeholder="jane@example.com" autoComplete="email" /></div>
                <div className="form-group"><label>Phone Number <span className="req-star">*</span></label><input type="tel" value={form.phone} onChange={e => setField('phone', e.target.value)} placeholder="07700 900000" autoComplete="tel" /></div>
              </div>
              <div className="form-row">
                <div className="form-group"><label>Postcode <span className="req-star">*</span></label><input type="text" value={form.postcode} onChange={e => setField('postcode', e.target.value.toUpperCase())} placeholder="B1 1AA" /></div>
                <div className="form-group"><label>Address <span className="opt-tag">Optional</span></label><input type="text" value={form.address} onChange={e => setField('address', e.target.value)} placeholder="123 Example Street, Birmingham" autoComplete="street-address" /></div>
              </div>
              <hr className="form-divider" />
              <p className="section-subheading">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                Right to Work in the UK
              </p>
              <div className="form-row">
                <div className="form-group">
                  <label>Right to Work Status <span className="req-star">*</span></label>
                  <select value={form.right_to_work} onChange={e => setField('right_to_work', e.target.value)}>
                    <option value="">Please select…</option>
                    {['British / Irish Citizen','EU Settled Status','UK Visa / Work Permit','Indefinite Leave to Remain'].map(o => <option key={o}>{o}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>National Insurance No. <span className="opt-tag">Optional</span></label>
                  <input type="text" value={form.ni_number} onChange={e => setField('ni_number', e.target.value)} placeholder="AB 12 34 56 C" />
                  <span className="form-hint">You can provide this after interview if preferred</span>
                </div>
              </div>
              <div className="step-nav">
                <span />
                <button type="button" className="btn btn-primary" onClick={next}>Continue <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg></button>
              </div>
            </div>
          )}

          {/* Step 1: Experience */}
          {step === 1 && (
            <div className="step-panel">
              <div className="step-heading"><h2>Experience &amp; Availability</h2><p>Help us understand your background and when you can work.</p></div>
              <div className="form-row">
                <div className="form-group">
                  <label>Years of Care Experience <span className="req-star">*</span></label>
                  <select value={form.experience} onChange={e => setField('experience', e.target.value)}>
                    <option value="">Please select…</option>
                    <option value="0">No experience (will train)</option>
                    <option value="less-1">Less than 1 year</option>
                    <option value="1-2">1–2 years</option>
                    <option value="2-5">2–5 years</option>
                    <option value="5+">5+ years</option>
                  </select>
                </div>
                <div className="form-group"><label>Current / Most Recent Role <span className="opt-tag">Optional</span></label><input type="text" value={form.current_position} onChange={e => setField('current_position', e.target.value)} placeholder="e.g. Care Worker at ABC Care" /></div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Preferred Hours <span className="req-star">*</span></label>
                  <select value={form.preferred_hours} onChange={e => setField('preferred_hours', e.target.value)}>
                    <option value="">Please select…</option>
                    {['Full Time (35–40 hrs/week)','Part Time (16–30 hrs/week)','Bank / Relief (flexible)','Nights only','Weekends only'].map(o => <option key={o}>{o}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Do you drive? <span className="req-star">*</span></label>
                  <select value={form.driver} onChange={e => setField('driver', e.target.value)}>
                    <option value="">Please select…</option>
                    <option value="yes-own">Yes – own vehicle</option>
                    <option value="yes-no-car">Yes – licence but no car</option>
                    <option value="no">No</option>
                  </select>
                </div>
              </div>
              <hr className="form-divider" />
              <p className="section-subheading">Days Available</p>
              <div className="checkbox-grid">
                {['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'].map(day => (
                  <label key={day} className="check-tile">
                    <input type="checkbox" checked={form.availability.includes(day)} onChange={() => toggleArray('availability', day)} />
                    <span>{day}</span>
                  </label>
                ))}
              </div>
              <hr className="form-divider" />
              <p className="section-subheading">Compliance &amp; Checks</p>
              <div className="checkbox-grid">
                {[
                  { val: 'dbs-enhanced', label: 'Enhanced DBS held' },
                  { val: 'dbs-update', label: 'On DBS Update Service' },
                  { val: 'first-aid', label: 'First Aid certified' },
                  { val: 'nvq2', label: 'NVQ / QCF Level 2' },
                  { val: 'nvq3', label: 'NVQ / QCF Level 3' },
                  { val: 'medication', label: 'Medication trained' },
                ].map(item => (
                  <label key={item.val} className="check-tile">
                    <input type="checkbox" checked={form.compliance.includes(item.val)} onChange={() => toggleArray('compliance', item.val)} />
                    <span>{item.label}</span>
                  </label>
                ))}
              </div>
              <div className="step-nav">
                <button type="button" className="btn btn-outline" onClick={back}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg> Back</button>
                <button type="button" className="btn btn-primary" onClick={next}>Continue <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg></button>
              </div>
            </div>
          )}

          {/* Step 2: Documents */}
          {step === 2 && (
            <div className="step-panel">
              <div className="step-heading"><h2>Supporting Documents</h2><p>Upload your CV and add a cover letter to strengthen your application. Both are optional.</p></div>
              <div className="form-row">
                <div className="form-group">
                  <label>CV URL <span className="opt-tag">Optional</span></label>
                  <input type="url" value={form.cv_url} onChange={e => setField('cv_url', e.target.value)} placeholder="https://drive.google.com/..." />
                  <span className="form-hint">Link to your CV on Google Drive, Dropbox, or similar</span>
                </div>
              </div>
              <div className="form-row single">
                <div className="form-group">
                  <label>Cover Letter <span className="opt-tag">Optional</span></label>
                  <textarea rows={6} value={form.cover_letter} onChange={e => setField('cover_letter', e.target.value)} placeholder="Tell us why you'd be a great fit for this role at Impact Healthcare." />
                  <span className="form-hint">Max 500 words. A personalised cover letter greatly improves your chances of success.</span>
                </div>
              </div>
              <hr className="form-divider" />
              <div className="form-row">
                <div className="form-group">
                  <label>How did you hear about us? <span className="opt-tag">Optional</span></label>
                  <select value={form.how_heard} onChange={e => setField('how_heard', e.target.value)}>
                    <option value="">Please select…</option>
                    {['Indeed','Google search','Facebook / Social media','Word of mouth / friend','NHS Jobs','Recruitment agency','Local newspaper','Other'].map(o => <option key={o}>{o}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Earliest Start Date <span className="opt-tag">Optional</span></label>
                  <input type="date" value={form.earliest_start} onChange={e => setField('earliest_start', e.target.value)} />
                </div>
              </div>
              <div className="step-nav">
                <button type="button" className="btn btn-outline" onClick={back}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg> Back</button>
                <button type="button" className="btn btn-primary" onClick={next}>Review Application <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg></button>
              </div>
            </div>
          )}

          {/* Step 3: Review */}
          {step === 3 && (
            <div className="step-panel">
              <div className="step-heading"><h2>Review Your Application</h2><p>Check your details before submitting. You can go back to edit any section.</p></div>
              <div className="review-block">
                <div className="review-block-header"><h4>Personal Details</h4><button type="button" className="review-edit-btn" onClick={() => setStep(0)}>Edit</button></div>
                <div className="review-grid">
                  <div className="review-field"><label>Full Name</label><p>{form.first_name} {form.last_name}</p></div>
                  <div className="review-field"><label>Email</label><p>{form.email}</p></div>
                  <div className="review-field"><label>Phone</label><p>{form.phone}</p></div>
                  <div className="review-field"><label>Postcode</label><p>{form.postcode}</p></div>
                  <div className="review-field"><label>Right to Work</label><p>{form.right_to_work}</p></div>
                </div>
              </div>
              <div className="review-block">
                <div className="review-block-header"><h4>Experience &amp; Availability</h4><button type="button" className="review-edit-btn" onClick={() => setStep(1)}>Edit</button></div>
                <div className="review-grid">
                  <div className="review-field"><label>Experience</label><p>{form.experience || '—'}</p></div>
                  <div className="review-field"><label>Preferred Hours</label><p>{form.preferred_hours || '—'}</p></div>
                  <div className="review-field"><label>Driver</label><p>{form.driver || '—'}</p></div>
                  <div className="review-field" style={{ gridColumn: 'span 2' }}><label>Availability</label><p>{form.availability.join(', ') || '—'}</p></div>
                </div>
              </div>
              <div className="review-block">
                <div className="review-block-header"><h4>Documents</h4><button type="button" className="review-edit-btn" onClick={() => setStep(2)}>Edit</button></div>
                <div className="review-grid">
                  <div className="review-field"><label>CV Link</label><p>{form.cv_url || 'Not provided'}</p></div>
                  <div className="review-field"><label>Cover Letter</label><p>{form.cover_letter ? 'Included' : 'Not provided'}</p></div>
                </div>
              </div>
              <div className="step-nav">
                <button type="button" className="btn btn-outline" onClick={back}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg> Back</button>
                <button type="button" className="btn btn-primary btn-lg" onClick={submit} disabled={submitting}>
                  {submitting ? 'Submitting…' : (<><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 11 3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg> Submit Application</>)}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

const styles = `
  :root{--primary:#65B268;--primary-dark:#4a9a4d;--primary-light:#e8f5e8}
  *{box-sizing:border-box}
  .apply-hero{background:linear-gradient(135deg,#1a3a1b,#2d5e30 50%,#3d7a40);padding:2rem 1.5rem;color:#fff}
  .apply-hero .container{max-width:760px;margin:0 auto;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:1rem}
  .apply-hero-job{display:flex;align-items:center;gap:.875rem}
  .apply-hero-logo{width:3rem;height:3rem;background:#65B268;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:.75rem;font-weight:900;color:#0d1f0d;letter-spacing:.04em}
  .apply-hero-title{font-size:1.375rem;font-weight:800;margin-bottom:.1rem}
  .apply-hero-sub{font-size:.875rem;color:rgba(255,255,255,.7)}
  .apply-progress-section{background:#fff;border-bottom:1px solid #e5e7eb;padding:1.25rem 1.5rem}
  .apply-progress-section .container{max-width:760px;margin:0 auto}
  .apply-steps-row{position:relative;display:flex;justify-content:space-between}
  .apply-progress-track{position:absolute;top:14px;left:0;right:0;height:2px;background:#e5e7eb;z-index:0}
  .apply-progress-fill{height:100%;background:#65B268;transition:width .4s}
  .apply-step-node{display:flex;flex-direction:column;align-items:center;gap:.4rem;z-index:1}
  .step-dot{width:28px;height:28px;border-radius:50%;background:#e5e7eb;color:#9ca3af;display:flex;align-items:center;justify-content:center;font-size:.8125rem;font-weight:700;border:2px solid #e5e7eb;transition:all .3s}
  .apply-step-node.active .step-dot{background:#65B268;border-color:#65B268;color:#0d1f0d}
  .step-node-label{font-size:.7rem;color:#9ca3af;text-align:center;white-space:nowrap;max-width:80px;display:block;overflow:hidden;text-overflow:ellipsis}
  .apply-step-node.active .step-node-label{color:#65B268;font-weight:600}
  .apply-body{background:#f0f2f5;padding:2rem 0 4rem}
  .apply-body .container{max-width:760px;margin:0 auto;padding:0 1.5rem}
  .error-banner{background:#fee2e2;border:1px solid #fca5a5;color:#991b1b;border-radius:8px;padding:1rem 1.25rem;margin-bottom:1.5rem}
  .error-banner ul{margin:.5rem 0 0 1.25rem}
  .step-panel{background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:1.75rem}
  .step-heading{margin-bottom:1.5rem}
  .step-heading h2{font-size:1.125rem;font-weight:700;margin-bottom:.25rem}
  .step-heading p{font-size:.875rem;color:#6b7280}
  .form-row{display:grid;grid-template-columns:1fr 1fr;gap:1rem;margin-bottom:1rem}
  .form-row.single{grid-template-columns:1fr}
  .form-group{display:flex;flex-direction:column;gap:.375rem}
  label{font-size:.8125rem;font-weight:500;color:#374151}
  input,select,textarea{padding:.625rem .875rem;border:1.5px solid #e5e7eb;border-radius:8px;font-size:.9375rem;color:#1a1a1a;outline:none;font-family:inherit;transition:border-color .2s;background:#fff;width:100%}
  input:focus,select:focus,textarea:focus{border-color:#65B268;box-shadow:0 0 0 3px rgba(101,178,104,.12)}
  textarea{resize:vertical;line-height:1.6}
  .req-star{color:#dc2626}
  .opt-tag{font-size:.7rem;color:#9ca3af;font-weight:400;background:#f3f4f6;padding:.1rem .4rem;border-radius:4px;margin-left:.25rem}
  .form-hint{font-size:.75rem;color:#9ca3af}
  .form-divider{border:none;border-top:1px solid #f3f4f6;margin:1.25rem 0}
  .section-subheading{display:flex;align-items:center;gap:.4rem;font-size:.875rem;font-weight:600;color:#374151;margin-bottom:.875rem}
  .section-subheading svg{color:#65B268}
  .checkbox-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:.5rem;margin-bottom:1rem}
  .check-tile{display:flex;align-items:center;gap:.5rem;padding:.5rem .75rem;border:1.5px solid #e5e7eb;border-radius:8px;cursor:pointer;font-size:.8125rem;color:#374151;transition:all .15s;background:#fff}
  .check-tile input{width:14px;height:14px;accent-color:#65B268;cursor:pointer;flex-shrink:0}
  .check-tile:has(input:checked){border-color:#65B268;background:#f0faf0;color:#166534}
  .step-nav{display:flex;align-items:center;justify-content:space-between;margin-top:1.75rem;padding-top:1.25rem;border-top:1px solid #f3f4f6}
  .btn{display:inline-flex;align-items:center;gap:.375rem;padding:.55rem 1.25rem;border-radius:8px;font-size:.875rem;font-weight:600;cursor:pointer;border:none;font-family:inherit;transition:all .2s;text-decoration:none}
  .btn-primary{background:#65B268;color:#0d1f0d;border:1.5px solid #65B268}
  .btn-primary:hover:not(:disabled){background:#4a9a4d;color:#fff;border-color:#4a9a4d}
  .btn-primary:disabled{opacity:.6;cursor:not-allowed}
  .btn-outline{background:#fff;color:#374151;border:1.5px solid #e5e7eb}
  .btn-outline:hover{border-color:#65B268;color:#65B268}
  .btn-lg{padding:.75rem 1.75rem;font-size:.9375rem}
  .review-block{border:1px solid #e5e7eb;border-radius:10px;overflow:hidden;margin-bottom:1rem}
  .review-block-header{display:flex;align-items:center;justify-content:space-between;padding:.875rem 1rem;background:#f9fafb;border-bottom:1px solid #e5e7eb}
  .review-block-header h4{font-size:.875rem;font-weight:600;color:#374151;margin:0}
  .review-edit-btn{background:none;border:1px solid #e5e7eb;border-radius:6px;padding:.25rem .75rem;font-size:.8125rem;color:#65B268;font-weight:500;cursor:pointer;font-family:inherit;transition:all .15s}
  .review-edit-btn:hover{background:#f0faf0}
  .review-grid{display:grid;grid-template-columns:1fr 1fr;gap:.625rem;padding:1rem}
  .review-field label{font-size:.75rem;color:#9ca3af;display:block;margin-bottom:.2rem}
  .review-field p{font-size:.875rem;font-weight:500;color:#374151;margin:0;word-break:break-all}
  .confirm-screen{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:2.5rem;text-align:center;max-width:600px;margin:0 auto}
  .confirm-icon{width:5rem;height:5rem;background:#dcfce7;border-radius:50%;display:flex;align-items:center;justify-content:center;margin:0 auto 1.25rem;color:#166534}
  .confirm-screen h2{font-size:1.5rem;font-weight:700;margin-bottom:.75rem}
  .confirm-screen>p{font-size:.9375rem;color:#4b5563;margin-bottom:1.25rem;line-height:1.6}
  .ref-number{display:inline-block;background:#f0faf0;border:1.5px solid #65B268;border-radius:8px;padding:.625rem 1.5rem;font-size:1.0625rem;font-weight:700;color:#065f46;letter-spacing:.08em;font-family:monospace;margin-bottom:1.5rem}
  .next-steps-box{background:#f9fafb;border-radius:10px;padding:1.25rem;margin-bottom:1.5rem;text-align:left}
  .next-steps-box h4{font-size:.9375rem;font-weight:700;margin-bottom:1rem;color:#111827}
  .next-steps-list{list-style:none;padding:0;display:flex;flex-direction:column;gap:.875rem}
  .next-step-li{display:flex;align-items:flex-start;gap:.75rem}
  .next-step-num{width:1.5rem;height:1.5rem;background:#65B268;color:#0d1f0d;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:.75rem;font-weight:700;flex-shrink:0;margin-top:2px}
  .next-step-li p{font-size:.875rem;color:#374151;margin:0;line-height:1.55}
  .confirm-actions{display:flex;gap:.75rem;justify-content:center;flex-wrap:wrap}
  @media(max-width:600px){
    .form-row{grid-template-columns:1fr}
    .review-grid{grid-template-columns:1fr}
  }
`;
