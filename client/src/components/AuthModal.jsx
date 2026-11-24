import { useState } from 'react';
import { ArrowRight, X } from 'lucide-react';

export default function AuthModal({ initialMode = 'signup', onClose, onAuthenticate }) {
  const [mode, setMode] = useState(initialMode);
  const [role, setRole] = useState('candidate');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const data = Object.fromEntries(new FormData(event.currentTarget));
    try { await onAuthenticate({ ...data, role }); }
    catch (failure) { setError(failure.message || 'Could not sign you in. Please try again.'); }
    finally { setBusy(false); }
  }

  return <div className="modal-backdrop" onClick={onClose}><form className="modal-card post-modal auth-modal" onSubmit={submit} onClick={(event) => event.stopPropagation()}>
    <button type="button" className="modal-close" onClick={onClose}><X size={19}/></button>
    <div className="eyebrow"><span className="live-dot"/> YOUR NEXT STEP STARTS HERE</div>
    <div className="auth-mode-toggle" role="tablist" aria-label="Account access">
      <button type="button" role="tab" aria-selected={mode === 'login'} className={mode === 'login' ? 'selected' : ''} onClick={() => { setMode('login'); setError(''); }}>Sign in</button>
      <button type="button" role="tab" aria-selected={mode === 'signup'} className={mode === 'signup' ? 'selected' : ''} onClick={() => { setMode('signup'); setError(''); }}>Sign up</button>
    </div>
    <h2>{mode === 'signup' ? 'Create your account' : 'Welcome back'}</h2>
    <p>{mode === 'signup' ? 'Join Launchpad to apply, save your resume, or find your next hire. You’ll be signed in automatically.' : 'Sign in to continue to your Launchpad account.'}</p>
    {mode === 'signup' && <>
      <div className="account-type-toggle" role="group" aria-label="Choose account type"><button type="button" className={role === 'candidate' ? 'selected' : ''} onClick={() => setRole('candidate')}>Job seeker</button><button type="button" className={role === 'employer' ? 'selected' : ''} onClick={() => setRole('employer')}>Hiring recruiter</button></div>
      <label className="form-label">{role === 'employer' ? 'Your name' : 'Full name'}<input name="name" autoComplete="name" required/></label>
      {role === 'employer' && <label className="form-label">Company name<input name="company" autoComplete="organization" required/></label>}
    </>}
    <label className="form-label">Email<input name="email" type="email" autoComplete="email" required/></label>
    <label className="form-label">Password<input name="password" type="password" minLength={8} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} required/>{mode === 'signup' && <small className="auth-hint">Use at least 8 characters.</small>}</label>
    {error && <p className="auth-error" role="alert">{error}</p>}
    <button className="search-button full" type="submit" disabled={busy}>{busy ? 'Please wait…' : mode === 'signup' ? 'Create account' : 'Sign in'} <ArrowRight size={16}/></button>
  </form></div>;
}
