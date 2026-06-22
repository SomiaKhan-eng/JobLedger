import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { loginUser } from '../services/api';
import { toast } from 'react-toastify';
import './Auth.css';

function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true);
    try {
      const res = await loginUser(form);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      toast.success('Welcome back!'); navigate('/dashboard');
    } catch (err) { toast.error(err.response?.data?.message || 'Login failed'); }
    setLoading(false);
  };
  return (
    <div className="auth-page">
      <div className="auth-left">
        <Link to="/" className="auth-logo"><span className="auth-logo-mark">◆</span> JobLedger</Link>
        <div className="auth-left-content">
          <h2 className="auth-left-title">Track your search.<br />Land faster.</h2>
          <p className="auth-left-sub">Manage applications, analyze your CV with AI, and connect your GitHub — all in one place.</p>
        </div>
        <p className="auth-left-footer">© 2026 JobLedger</p>
      </div>
      <div className="auth-right">
        <div className="auth-box">
          <h1 className="auth-title">Sign in</h1>
          <p className="auth-sub">No account? <Link to="/register" className="auth-link">Register →</Link></p>
          <form onSubmit={handleSubmit} className="auth-form">
            <div className="auth-field"><label className="label">Email</label><input className="input" type="email" name="email" placeholder="you@example.com" value={form.email} onChange={handleChange} required /></div>
            <div className="auth-field"><label className="label">Password</label><input className="input" type="password" name="password" placeholder="••••••••" value={form.password} onChange={handleChange} required /></div>
            <button type="submit" className="btn btn-primary auth-submit" disabled={loading}>{loading ? 'Signing in...' : 'Sign in'}</button>
          </form>
        </div>
      </div>
    </div>
  );
}
export default Login;
