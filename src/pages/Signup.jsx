import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { register } from '../services/api';

const styles = {
  page: {
    minHeight: '100vh',
    background: '#0a0a0f',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: "'Georgia', 'Times New Roman', serif",
    padding: '2rem',
  },
  bg: {
    position: 'fixed', inset: 0, zIndex: 0,
    background: 'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(180,30,30,0.18) 0%, transparent 70%)',
    pointerEvents: 'none',
  },
  card: {
    position: 'relative', zIndex: 1,
    width: '100%', maxWidth: '420px',
    background: 'rgba(15,15,20,0.95)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '4px',
    padding: '2.5rem',
  },
  logo: {
    fontSize: '2rem', fontWeight: 700, letterSpacing: '0.15em',
    color: '#e50914', textAlign: 'center', marginBottom: '0.25rem',
    fontFamily: "'Georgia', serif",
  },
  sub: {
    textAlign: 'center', color: 'rgba(255,255,255,0.35)',
    fontSize: '0.72rem', letterSpacing: '0.25em', textTransform: 'uppercase',
    marginBottom: '2rem',
  },
  field: { marginBottom: '1rem' },
  label: {
    display: 'block', fontSize: '0.7rem', letterSpacing: '0.15em',
    textTransform: 'uppercase', color: 'rgba(255,255,255,0.45)',
    marginBottom: '0.4rem',
  },
  input: {
    width: '100%', background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.12)',
    borderRadius: '3px', padding: '0.75rem 1rem',
    color: '#fff', fontSize: '0.9rem', outline: 'none',
    fontFamily: 'inherit', boxSizing: 'border-box',
    transition: 'border-color 0.2s',
  },
  inputFocus: { borderColor: 'rgba(229,9,20,0.6)' },
  btn: {
    width: '100%', background: '#e50914', border: 'none',
    borderRadius: '3px', padding: '0.85rem',
    color: '#fff', fontSize: '0.85rem', letterSpacing: '0.15em',
    textTransform: 'uppercase', cursor: 'pointer', marginTop: '0.5rem',
    fontFamily: "'Georgia', serif", fontWeight: 700,
    transition: 'background 0.2s',
  },
  error: {
    background: 'rgba(229,9,20,0.12)', border: '1px solid rgba(229,9,20,0.3)',
    borderRadius: '3px', padding: '0.6rem 0.9rem',
    color: '#ff6b6b', fontSize: '0.82rem', marginBottom: '1rem',
  },
  footer: {
    textAlign: 'center', marginTop: '1.5rem',
    color: 'rgba(255,255,255,0.35)', fontSize: '0.82rem',
  },
  link: { color: '#e50914', textDecoration: 'none' },
};

export default function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', email: '', phone: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState('');

  const validate = () => {
    if (!form.username.trim()) return 'Username is required';
    if (!/\S+@\S+\.\S+/.test(form.email)) return 'Enter a valid email';
    if (!/^\d+$/.test(form.phone)) return 'Phone must be numeric';
    if (form.password.length < 8) return 'Password must be at least 8 characters';
    if (form.password !== form.confirm) return 'Passwords do not match';
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validate();
    if (err) { setError(err); return; }
    setError(''); setLoading(true);
    try {
      const res = await register({
        username: form.username, email: form.email,
        phone: form.phone, password: form.password
      });
      const data = await res.json();
      if (res.ok) { navigate('/login'); }
      else { setError(data.msg || 'Registration failed'); }
    } catch {
      setError('Network error. Is the backend running?');
    } finally { setLoading(false); }
  };

  const fields = [
    { key: 'username', label: 'Username', type: 'text' },
    { key: 'email',    label: 'Email',    type: 'email' },
    { key: 'phone',    label: 'Phone',    type: 'tel' },
    { key: 'password', label: 'Password', type: 'password' },
    { key: 'confirm',  label: 'Confirm password', type: 'password' },
  ];

  return (
    <div style={styles.page}>
      <div style={styles.bg} />
      <div style={styles.card}>
        <div style={styles.logo}>KODFLIX</div>
        <div style={styles.sub}>Create your account</div>
        {error && <div style={styles.error}>{error}</div>}
        <form onSubmit={handleSubmit}>
          {fields.map(f => (
            <div key={f.key} style={styles.field}>
              <label style={styles.label}>{f.label}</label>
              <input
                type={f.type}
                value={form[f.key]}
                onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                onFocus={() => setFocused(f.key)}
                onBlur={() => setFocused('')}
                style={{ ...styles.input, ...(focused === f.key ? styles.inputFocus : {}) }}
                autoComplete="off"
              />
            </div>
          ))}
          <button
            type="submit"
            style={{ ...styles.btn, ...(loading ? { background: '#900' } : {}) }}
            disabled={loading}
          >
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>
        <div style={styles.footer}>
          Already have an account?{' '}
          <Link to="/login" style={styles.link}>Sign in</Link>
        </div>
      </div>
    </div>
  );
}
