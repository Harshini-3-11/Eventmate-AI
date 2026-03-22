import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import './AuthPages.css';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form,    setForm]    = useState({ email:'', password:'' });
  const [errors,  setErrors]  = useState({});
  const [loading, setLoading] = useState(false);

  const set = (k,v) => { setForm(f=>({...f,[k]:v})); setErrors(e=>({...e,[k]:''})); };

  const handleSubmit = async () => {
    const e = {};
    if (!form.email)    e.email    = 'Please enter your email.';
    if (!form.password) e.password = 'Please enter your password.';
    if (Object.keys(e).length) { setErrors(e); return; }
    setLoading(true);
    try {
      const userData = await login(form.email, form.password);
      toast.success(`Welcome back, ${userData.name}! 👋`);
      if (userData.role === 'ADMIN')          navigate('/admin');
      else if (userData.role === 'ORGANIZER') navigate('/organizer/dashboard');
      else                                    navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid email or password.');
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="logo-row">
          <div className="logo-icon">🎟️</div>
          <h1>EventMate</h1>
        </div>
        <p className="auth-sub">Welcome back! Sign in to continue</p>

        <div className="auth-field">
          <label>Email</label>
          <input type="email" value={form.email} onChange={e=>set('email',e.target.value)}
            placeholder="e.g. john.doe@gmail.com"
            onKeyDown={e=>e.key==='Enter'&&handleSubmit()}/>
          {errors.email && <div className="err-msg">{errors.email}</div>}
        </div>
        <div className="auth-field">
          <label>Password</label>
          <input type="password" value={form.password} onChange={e=>set('password',e.target.value)}
            placeholder="Enter your password"
            onKeyDown={e=>e.key==='Enter'&&handleSubmit()}/>
          {errors.password && <div className="err-msg">{errors.password}</div>}
        </div>

        <div className="forgot-link"><span>Forgot password?</span></div>

        <button className="auth-btn" onClick={handleSubmit} disabled={loading}>
          {loading ? 'Signing in...' : 'Login'}
        </button>
        <p className="auth-switch">Don't have an account? <Link to="/register">Register here</Link></p>
      </div>
    </div>
  );
}
