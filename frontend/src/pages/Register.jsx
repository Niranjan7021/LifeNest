import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { errorMessage } from '../services/api';

export default function Register() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ full_name: '', email: '', password: '', confirm_password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (form.full_name.trim().length < 2) return setError('Please enter your full name.');
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return setError('Please enter a valid email address.');
    if (form.password.length < 8 || !/[A-Za-z]/.test(form.password) || !/\d/.test(form.password))
      return setError('Password must be at least 8 characters with a letter and a number.');
    if (form.password !== form.confirm_password) return setError('Passwords do not match.');
    setBusy(true);
    setError('');
    try {
      await register(form);
      toast.success('Account created. Welcome to LifeNest!');
      navigate('/', { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout>
      <h1>Create your nest</h1>
      <p className="muted">One account for your tasks, home stock and appliances.</p>
      <form onSubmit={submit} noValidate className="form">
        <div className="field"><label htmlFor="full_name">Full name</label>
          <input id="full_name" autoComplete="name" value={form.full_name} onChange={set('full_name')} placeholder="Your name" /></div>
        <div className="field"><label htmlFor="email">Email</label>
          <input id="email" type="email" autoComplete="email" value={form.email} onChange={set('email')} placeholder="you@example.com" /></div>
        <div className="field"><label htmlFor="password">Password</label>
          <input id="password" type="password" autoComplete="new-password" value={form.password} onChange={set('password')} placeholder="8+ characters, letters and numbers" /></div>
        <div className="field"><label htmlFor="confirm_password">Confirm password</label>
          <input id="confirm_password" type="password" autoComplete="new-password" value={form.confirm_password} onChange={set('confirm_password')} placeholder="Repeat password" /></div>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Creating…' : 'Register'}</button>
      </form>
      <p className="auth-switch">Already have an account? <Link to="/login">Login</Link></p>
    </AuthLayout>
  );
}
