import { useEffect, useState } from 'react';
import Router from 'next/router';

function getAuth() {
  if (typeof window === 'undefined') return { token: null, user: null };
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  return { token, user };
}

export default function NotesPage() {
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [error, setError] = useState('');
  const [user, setUser] = useState(null);

  useEffect(() => {
    const auth = getAuth();
    if (!auth.token) {
      Router.push('/');
      return;
    }
    setUser(auth.user);
    fetchNotes(auth.token);
  }, []);

  async function fetchNotes(tokenParam) {
    const t = tokenParam || localStorage.getItem('token');
    const res = await fetch('/api/notes', { headers: { Authorization: `Bearer ${t}` }});
    if (res.ok) {
      setNotes(await res.json());
    } else {
      setError('Failed to load notes');
    }
  }

  async function createNote(e) {
    e.preventDefault();
    setError('');
    const t = localStorage.getItem('token');
    const res = await fetch('/api/notes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${t}` },
      body: JSON.stringify({ title, content }),
    });
    if (res.status === 402) {
      setError('Limit reached. Upgrade to Pro.');
    } else if (!res.ok) {
      const d = await res.json().catch(()=>({}));
      setError(d.error || 'Failed to create note');
    } else {
      setTitle(''); setContent('');
      fetchNotes(t);
    }
  }

  async function deleteNote(id) {
    const t = localStorage.getItem('token');
    const res = await fetch(`/api/notes/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${t}` }});
    if (res.ok) fetchNotes(t);
  }

  async function upgrade() {
    const t = localStorage.getItem('token');
    const userLocal = JSON.parse(localStorage.getItem('user') || '{}');
    const slug = userLocal?.tenant?.slug;
    if (!slug) { alert('Tenant info missing'); return; }
    const res = await fetch(`/api/tenants/${slug}/upgrade`, { method: 'POST', headers: { Authorization: `Bearer ${t}` }});
    if (res.ok) {
      alert('Upgraded to PRO');
      const updated = await res.json();
      const u = JSON.parse(localStorage.getItem('user'));
      u.tenant.plan = updated.tenant.plan;
      localStorage.setItem('user', JSON.stringify(u));
      setUser(u);
      fetchNotes(t);
    } else {
      const d = await res.json().catch(()=>({}));
      alert(d.error || 'Upgrade failed');
    }
  }

  return (
    <div style={{ maxWidth: 800, margin: '40px auto', padding: 20 }}>
      <h1>Notes</h1>
      <p>Tenant: <strong>{user?.tenant?.slug}</strong> — Plan: <strong>{user?.tenant?.plan}</strong></p>
      {error && <div style={{ color: 'red' }}>{error}</div>}

      <form onSubmit={createNote} style={{ marginBottom: 20 }}>
        <div><input value={title} onChange={(e)=>setTitle(e.target.value)} placeholder="Title" required style={{ width: '100%', padding: 8 }} /></div>
        <div style={{ marginTop: 8 }}><textarea value={content} onChange={(e)=>setContent(e.target.value)} placeholder="Content" style={{ width: '100%', padding: 8 }} /></div>
        <div style={{ marginTop: 8 }}>
          <button type="submit">Create Note</button>
        </div>
      </form>

      <h2>Your notes</h2>
      <ul>
        {notes.map(n => (
          <li key={n.id} style={{ marginBottom: 8 }}>
            <strong>{n.title}</strong><br />
            <small>{n.content}</small><br />
            <button onClick={() => deleteNote(n.id)}>Delete</button>
          </li>
        ))}
      </ul>

      {user?.tenant?.plan === 'FREE' && (
        <div style={{ marginTop: 20 }}>
          <p>You are on the Free plan (limit: 3 notes).</p>
          <button onClick={upgrade}>Upgrade to Pro</button>
        </div>
      )}
    </div>
  );
}
