'use client';
import { useState } from 'react';

export default function AuthPanel({ supabase }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState({ text: '', ok: false });

  async function submit(mode) {
    setMsg({ text: '', ok: false });
    if (!email.trim() || password.length < 6) {
      setMsg({ text: 'Enter a valid email and a password of at least 6 characters.', ok: false });
      return;
    }
    const creds = { email: email.trim().toLowerCase(), password };
    const { data, error } = mode === 'login'
      ? await supabase.auth.signInWithPassword(creds)
      : await supabase.auth.signUp(creds);
    if (error) setMsg({ text: error.message, ok: false });
    else if (mode === 'register' && !data.session)
      setMsg({ text: 'Account created. Check your email to confirm it, then log in.', ok: true });
    // on success the session listener in page.js shows the app
  }

  return (
    <section id="auth" className="auth">
      <div className="hero">
        <h1>Where we going? Let’s pack.</h1>
        <p>Drop your dates and plans. Packit checks the weather and builds your list, so you stop forgetting your charger.</p>
        <ul><li>☁️ weather-smart</li><li>✅ tick it off</li><li>🧳 saved trips</li></ul>
      </div>
      <div className="sheet">
        <h2>Jump in</h2>
        <label>Email<input type="email" autoComplete="email" placeholder="you@email.com" value={email} onChange={e => setEmail(e.target.value)} /></label>
        <label>Password<input type="password" autoComplete="current-password" placeholder="At least 6 characters" value={password}
          onChange={e => setPassword(e.target.value)} onKeyDown={e => e.key === 'Enter' && submit('login')} /></label>
        <div className="row">
          <button className="btn" onClick={() => submit('login')}>Log in</button>
          <button className="btn-line" onClick={() => submit('register')}>Create account</button>
        </div>
        <p className="err" role="alert" style={msg.ok ? { color: 'var(--ok)' } : undefined}>{msg.text}</p>
      </div>
    </section>
  );
}
