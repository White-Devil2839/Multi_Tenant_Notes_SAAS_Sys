import { useState } from 'react';
import Router from 'next/router';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');

  async function submit(e) {
    e.preventDefault();
    setErr('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErr(data.error || 'Login failed');
        return;
      }
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      Router.push('/notes');
    } catch (e) {
      setErr('Network error');
    }
  }

  return (
    <div style={{ maxWidth: 600, margin: '40px auto', padding: 20 }}>
      <h1>Notes SaaS — Login</h1>
      <p>Use provided test accounts. Password is <b>password</b>.</p>
      <form onSubmit={submit}>
        <div style={{ marginBottom: 8 }}>
          <input placeholder="Email" value={email} onChange={(e)=>setEmail(e.target.value)} style={{ width: '100%', padding: 8 }} />
        </div>
        <div style={{ marginBottom: 8 }}>
          <input type="password" placeholder="Password" value={password} onChange={(e)=>setPassword(e.target.value)} style={{ width: '100%', padding: 8 }} />
        </div>
        <button type="submit" style={{ padding: '8px 16px' }}>Login</button>
      </form>
      {err && <p style={{ color: 'red' }}>{err}</p>}
      <hr />
      <h3>Quick test accounts</h3>
      <ul>
        <li>admin@acme.test (Admin)</li>
        <li>user@acme.test (Member)</li>
        <li>admin@globex.test (Admin)</li>
        <li>user@globex.test (Member)</li>
      </ul>
    </div>
  );
}
