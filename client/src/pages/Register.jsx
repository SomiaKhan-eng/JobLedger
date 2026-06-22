import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { registerUser } from '../services/api';
import { toast } from 'react-toastify';
import './Auth.css';

function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true);
    try { await registerUser(form); toast.success('Account created!'); navigate('/login'); }
    catch (err) { toast.error(err.response?.data?.message || 'Registration failed'); }
    setLoading(false);
  };
  return (
    <div className="auth-page">
      <div className="auth-left">
        <Link to="/" className="auth-logo"><span className="auth-logo-mark">◆</span> JobLedger</Link>
        <div className="auth-left-content">
          <h2 className="auth-left-title">Your job search,<br />organized.</h2>
          <p className="auth-left-sub">Join JobLedger and take control of your applications with AI-powered insights.</p>
        </div>
        <p className="auth-left-footer">© 2026 JobLedger</p>
      </div>
      <div className="auth-right">
        <div className="auth-box">
          <h1 className="auth-title">Create account</h1>
          <p className="auth-sub">Already registered? <Link to="/login" className="auth-link">Sign in →</Link></p>
          <form onSubmit={handleSubmit} className="auth-form">
            <div className="auth-field"><label className="label">Full Name</label><input className="input" type="text" name="name" placeholder="Somia Khan" value={form.name} onChange={handleChange} required /></div>
            <div className="auth-field"><label className="label">Email</label><input className="input" type="email" name="email" placeholder="you@example.com" value={form.email} onChange={handleChange} required /></div>
            <div className="auth-field"><label className="label">Password</label><input className="input" type="password" name="password" placeholder="••••••••" value={form.password} onChange={handleChange} required /></div>
            <button type="submit" className="btn btn-primary auth-submit" disabled={loading}>{loading ? 'Creating...' : 'Create account'}</button>
          </form>
        </div>
      </div>
    </div>
  );
}
export default Register;
