'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function SetupPage() {
  const router = useRouter();
  const [form, setForm] = useState({ full_name: '', username: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm) { setError('Passwords do not match.'); return; }
    if (form.password.length < 8) { setError('Password must be at least 8 characters.'); return; }
    setLoading(true);
    const res = await fetch('/api/setup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) { setError(data.error || 'Something went wrong.'); return; }
    setDone(true);
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f0f2f5', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '2.5rem 1rem', fontFamily: 'Inter,-apple-system,sans-serif' }}>
      <div style={{ width: '100%', maxWidth: 460, background: '#fff', borderRadius: 14, boxShadow: '0 8px 40px rgba(0,0,0,.12)', overflow: 'hidden' }}>
        <div style={{ background: '#111827', padding: '2rem', textAlign: 'center' }}>
          <div style={{ width: '3.5rem', height: '3.5rem', background: '#65B268', borderRadius: 12, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, color: '#0d1f0d', marginBottom: '1rem', fontSize: '0.9rem' }}>IH</div>
          <h1 style={{ color: '#fff', fontSize: '1.125rem', fontWeight: 700 }}>Impact Healthcare — Admin Setup</h1>
          <p style={{ color: 'rgba(255,255,255,.45)', fontSize: '0.8125rem', marginTop: '0.25rem' }}>Create the first administrator account</p>
        </div>
        <div style={{ padding: '2rem' }}>
          {done ? (
            <div style={{ background: '#dcfce7', border: '1px solid #86efac', color: '#166534', padding: '1.25rem', borderRadius: 8, fontSize: '0.9375rem', lineHeight: 1.6 }}>
              <strong style={{ display: 'block', marginBottom: '0.5rem' }}>✓ Admin account created!</strong>
              <a href="/portal" style={{ color: '#65B268', fontWeight: 600 }}>→ Go to Portal to sign in</a>
            </div>
          ) : (
            <>
              <div style={{ background: '#fef3c7', border: '1px solid #fde68a', color: '#92400e', padding: '0.625rem 1rem', borderRadius: 8, fontSize: '0.8125rem', marginBottom: '1.5rem' }}>
                ⚠ One-time setup — delete <code>/app/setup</code> after use
              </div>
              {error && <div style={{ background: '#fee2e2', border: '1px solid #fca5a5', color: '#991b1b', padding: '0.75rem 1rem', borderRadius: 8, fontSize: '0.875rem', marginBottom: '1rem' }}>{error}</div>}
              <form onSubmit={handleSubmit}>
                {[
                  { label: 'Full Name', key: 'full_name', type: 'text', placeholder: 'Site Administrator' },
                  { label: 'Username', key: 'username', type: 'text', placeholder: 'admin' },
                  { label: 'Email Address', key: 'email', type: 'email', placeholder: 'admin@impacthealthcare.co.uk' },
                  { label: 'Password', key: 'password', type: 'password', placeholder: 'Min 8 characters' },
                  { label: 'Confirm Password', key: 'confirm', type: 'password', placeholder: 'Repeat password' },
                ].map(f => (
                  <div key={f.key} style={{ marginBottom: '1.125rem' }}>
                    <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.375rem' }}>{f.label}</label>
                    <input type={f.type} placeholder={f.placeholder} value={(form as any)[f.key]}
                      onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} required
                      style={{ width: '100%', padding: '0.625rem 0.875rem', border: '1.5px solid #e5e7eb', borderRadius: 8, fontSize: '0.9375rem', outline: 'none', fontFamily: 'inherit' }} />
                  </div>
                ))}
                <button type="submit" disabled={loading}
                  style={{ width: '100%', padding: '0.75rem', borderRadius: 8, fontSize: '1rem', fontWeight: 600, background: '#65B268', color: '#0d1f0d', border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}>
                  {loading ? 'Creating...' : 'Create Admin Account'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
