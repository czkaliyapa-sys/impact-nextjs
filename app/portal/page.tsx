'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function PortalPage() {
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [regForm, setRegForm] = useState({ first_name: '', last_name: '', email: '', phone: '', password: '', confirm_password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (!loginForm.email || !loginForm.password) { setError('Please enter your email and password.'); return; }
    setLoading(true); setError('');
    const res = await signIn('credentials', {
      email: loginForm.email,
      password: loginForm.password,
      redirect: false,
    });
    setLoading(false);
    if (res?.error) {
      setError('Invalid email or password.');
    } else if (res?.ok) {
      // Fetch session to check role
      const sessionRes = await fetch('/api/auth/session');
      const session = await sessionRes.json();
      if (session?.user?.role === 'admin') {
        router.push('/admin');
      } else {
        router.push('/dashboard');
      }
    }
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    const { first_name, last_name, email, password, confirm_password, phone } = regForm;
    if (!first_name || !last_name || !email || !password) { setError('Please fill in all required fields.'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError('Please enter a valid email address.'); return; }
    if (password.length < 8) { setError('Password must be at least 8 characters.'); return; }
    if (password !== confirm_password) { setError('Passwords do not match.'); return; }
    setLoading(true); setError('');
    const res = await fetch('/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ first_name, last_name, email, phone, password }),
    });
    const data = await res.json();
    if (!data.success) { setLoading(false); setError(data.error || 'Registration failed.'); return; }
    // Auto sign in
    const signInRes = await signIn('credentials', { email, password, redirect: false });
    setLoading(false);
    if (signInRes?.ok) { router.push('/dashboard'); }
    else { setError('Account created! Please sign in.'); setTab('login'); }
  }

  return (
    <>
      <style>{`
        *{box-sizing:border-box;margin:0;padding:0}
        .portal-wrap{font-family:'Inter',-apple-system,sans-serif;background:#f0f2f5;min-height:100vh;display:flex;flex-direction:column;color:#1a1a1a}
        .top-bar{background:#000;padding:0 1.5rem;height:4rem;display:flex;align-items:center;justify-content:space-between}
        .top-bar a{color:rgba(255,255,255,.6);font-size:.875rem;text-decoration:none;display:flex;align-items:center;gap:.4rem;transition:color .2s}
        .top-bar a:hover{color:#fff}
        .top-bar .logo{color:#65B268;font-weight:700;font-size:1rem;letter-spacing:.02em}
        .page{flex:1;display:flex;align-items:center;justify-content:center;padding:2rem 1rem}
        .card{background:#fff;border-radius:14px;box-shadow:0 8px 40px rgba(0,0,0,.12);width:100%;max-width:460px;overflow:hidden}
        .card-head{background:#111827;padding:2rem;text-align:center}
        .brand-badge{width:3.5rem;height:3.5rem;background:#65B268;border-radius:12px;display:inline-flex;align-items:center;justify-content:center;font-size:.9rem;font-weight:900;color:#0d1f0d;margin-bottom:1rem;letter-spacing:.04em}
        .card-head h1{color:#fff;font-size:1.125rem;font-weight:700;margin-bottom:.25rem}
        .card-head p{color:rgba(255,255,255,.45);font-size:.8125rem}
        .tabs{display:grid;grid-template-columns:1fr 1fr;border-bottom:1px solid #e5e7eb}
        .tab{padding:.875rem;text-align:center;font-size:.9rem;font-weight:500;color:#6b7280;cursor:pointer;border:none;background:none;font-family:inherit;transition:all .2s;border-bottom:2px solid transparent}
        .tab.active{color:#65B268;border-bottom-color:#65B268;background:#fafffe}
        .tab:hover:not(.active){color:#1a1a1a;background:#f9fafb}
        .card-body{padding:2rem}
        .form-group{margin-bottom:1.125rem}
        .form-row{display:grid;grid-template-columns:1fr 1fr;gap:.75rem;margin-bottom:1.125rem}
        label{display:block;font-size:.8125rem;font-weight:500;margin-bottom:.375rem;color:#374151}
        input{width:100%;padding:.625rem .875rem;border:1.5px solid #e5e7eb;border-radius:8px;font-size:.9375rem;color:#1a1a1a;outline:none;transition:border-color .2s;font-family:inherit}
        input:focus{border-color:#65B268;box-shadow:0 0 0 3px rgba(101,178,104,.12)}
        .btn{width:100%;padding:.75rem;border-radius:8px;font-size:.9375rem;font-weight:600;background:#65B268;color:#0d1f0d;border:none;cursor:pointer;transition:background .2s;font-family:inherit;margin-top:.5rem;display:flex;align-items:center;justify-content:center}
        .btn:hover:not(:disabled){background:#4a9a4d;color:#fff}
        .btn:disabled{opacity:.65;cursor:not-allowed}
        .error-box{background:#fee2e2;border:1px solid #fca5a5;color:#991b1b;padding:.75rem 1rem;border-radius:8px;font-size:.875rem;margin-bottom:1.25rem;display:flex;gap:.5rem;align-items:flex-start}
        .switch-link{text-align:center;font-size:.875rem;color:#6b7280;margin-top:1.25rem}
        .switch-link button{color:#65B268;font-weight:600;background:none;border:none;cursor:pointer;font-family:inherit;font-size:inherit;padding:0}
        .switch-link button:hover{text-decoration:underline}
        .hint{font-size:.75rem;color:#9ca3af;margin-top:.3rem}
        .card-foot{padding:.875rem 2rem;border-top:1px solid #f3f4f6;text-align:center;font-size:.8125rem;color:#9ca3af}
        .card-foot a{color:#65B268}
      `}</style>

      <div className="portal-wrap">
        <div className="top-bar">
          <Link href="/">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
            Back to site
          </Link>
          <span className="logo">Impact Healthcare</span>
          <span style={{ width: 90 }} />
        </div>

        <div className="page">
          <div className="card">
            <div className="card-head">
              <div className="brand-badge">IH</div>
              <h1>Impact Healthcare Portal</h1>
              <p>Sign in or create an account to continue</p>
            </div>

            <div className="tabs">
              <button className={`tab${tab === 'login' ? ' active' : ''}`} onClick={() => { setTab('login'); setError(''); }}>Sign In</button>
              <button className={`tab${tab === 'register' ? ' active' : ''}`} onClick={() => { setTab('register'); setError(''); }}>Create Account</button>
            </div>

            <div className="card-body">
              {error && (
                <div className="error-box">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: 1 }}><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                  {error}
                </div>
              )}

              {tab === 'login' && (
                <form onSubmit={handleLogin} noValidate>
                  <div className="form-group">
                    <label>Email address or username</label>
                    <input type="text" value={loginForm.email} onChange={e => setLoginForm(p => ({ ...p, email: e.target.value }))} placeholder="you@example.com" autoComplete="username" />
                  </div>
                  <div className="form-group">
                    <label>Password</label>
                    <input type="password" value={loginForm.password} onChange={e => setLoginForm(p => ({ ...p, password: e.target.value }))} placeholder="••••••••" autoComplete="current-password" />
                  </div>
                  <button type="submit" className="btn" disabled={loading}>{loading ? 'Signing in…' : 'Sign In'}</button>
                  <div className="switch-link" style={{ marginTop: '1rem' }}>
                    Don&apos;t have an account? <button type="button" onClick={() => { setTab('register'); setError(''); }}>Create one free</button>
                  </div>
                </form>
              )}

              {tab === 'register' && (
                <form onSubmit={handleRegister} noValidate>
                  <div className="form-row">
                    <div>
                      <label>First Name *</label>
                      <input type="text" value={regForm.first_name} onChange={e => setRegForm(p => ({ ...p, first_name: e.target.value }))} placeholder="Jane" autoComplete="given-name" />
                    </div>
                    <div>
                      <label>Last Name *</label>
                      <input type="text" value={regForm.last_name} onChange={e => setRegForm(p => ({ ...p, last_name: e.target.value }))} placeholder="Smith" autoComplete="family-name" />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Email Address *</label>
                    <input type="email" value={regForm.email} onChange={e => setRegForm(p => ({ ...p, email: e.target.value }))} placeholder="jane@example.com" autoComplete="email" />
                    <p className="hint">Use the same email you applied with to see your application history.</p>
                  </div>
                  <div className="form-group">
                    <label>Phone Number</label>
                    <input type="tel" value={regForm.phone} onChange={e => setRegForm(p => ({ ...p, phone: e.target.value }))} placeholder="07700 900 000" autoComplete="tel" />
                  </div>
                  <div className="form-group">
                    <label>Password * <span style={{ color: '#9ca3af', fontWeight: 400 }}>(min 8 characters)</span></label>
                    <input type="password" value={regForm.password} onChange={e => setRegForm(p => ({ ...p, password: e.target.value }))} placeholder="Strong password" autoComplete="new-password" />
                  </div>
                  <div className="form-group">
                    <label>Confirm Password *</label>
                    <input type="password" value={regForm.confirm_password} onChange={e => setRegForm(p => ({ ...p, confirm_password: e.target.value }))} placeholder="Repeat password" autoComplete="new-password" />
                  </div>
                  <button type="submit" className="btn" disabled={loading}>{loading ? 'Creating account…' : 'Create Account'}</button>
                  <div className="switch-link">
                    Already have an account? <button type="button" onClick={() => { setTab('login'); setError(''); }}>Sign in</button>
                  </div>
                </form>
              )}
            </div>

            <div className="card-foot">
              By continuing you agree to our <a href="#">Privacy Policy</a> &amp; <a href="#">Terms</a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
