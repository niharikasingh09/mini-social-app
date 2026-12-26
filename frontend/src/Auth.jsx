import { useState } from 'react';
import { api } from './api';

export default function Auth({ onLogin }) {
  const [signup, setSignup] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      const data = Object.fromEntries(new FormData(e.target));
      const user = await api(signup ? '/auth/signup' : '/auth/login', data);
      if (signup) { setSignup(false); setError('Account created. Log in to continue.'); }
      else onLogin(user);
    } catch (err) { setError(err.message); }
    setBusy(false);
  }

  return (
    <main className="auth">
      <form className="card" onSubmit={submit}>
        <h1>{signup ? 'Create account' : 'Log in'}</h1>
        {signup && <input name="username" placeholder="Username" required />}
        <input name="email" type="email" placeholder="Email" required />
        <input name="password" type="password" placeholder="Password" minLength="6" required />
        {error && <p role="alert">{error}</p>}
        <button className="primary" disabled={busy}>{busy ? 'Please wait…' : signup ? 'Sign up' : 'Log in'}</button>
        <button type="button" className="link" onClick={() => { setSignup(!signup); setError(''); }}>
          {signup ? 'I already have an account' : 'Create a new account'}
        </button>
      </form>
    </main>
  );
}
