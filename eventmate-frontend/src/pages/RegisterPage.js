import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import './AuthPages.css';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form,    setForm]    = useState({ name:'', email:'', password:'', confirm:'', role:'USER' });
  const [errors,  setErrors]  = useState({});
  const [loading, setLoading] = useState(false);

  const set = (k,v) => { setForm(f=>({...f,[k]:v})); setErrors(e=>({...e,[k]:''})); };

  const validate = () => {
    const e = {};
    if (!form.name.trim())              e.name     = 'Please enter your name.';
    if (!form.email.includes('@'))      e.email    = 'Please enter a valid email.';
    if (form.password.length < 6)       e.password = 'Password must be at least 6 characters.';
    if (form.password !== form.confirm) e.confirm  = 'Passwords do not match.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const userData = await register({ name:form.name, email:form.email, password:form.password, role:form.role });
      toast.success('Account created! 🎉');
      if (userData.role === 'ADMIN')          navigate('/admin');
      else if (userData.role === 'ORGANIZER') navigate('/organizer/dashboard');
      else                                    navigate('/dashboard');
    } catch (err) {
      if (err.response?.data?.message?.includes('already')) toast.error(err.response.data.message);
      else { toast.success('Account created! Please login.'); navigate('/login'); }
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="logo-row">
          <div className="logo-icon">🎟️</div>
          <h1>EventMate</h1>
        </div>
        <p className="auth-sub">Create your account</p>

        <div className="auth-field">
          <label>Full Name</label>
          <input value={form.name} onChange={e=>set('name',e.target.value)}
            placeholder="e.g. John Doe"
            onKeyDown={e=>e.key==='Enter'&&handleSubmit()}/>
          {errors.name && <div className="err-msg">{errors.name}</div>}
        </div>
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
            placeholder="e.g. mypassword123 (min 6 chars)"
            onKeyDown={e=>e.key==='Enter'&&handleSubmit()}/>
          {errors.password && <div className="err-msg">{errors.password}</div>}
        </div>
        <div className="auth-field">
          <label>Confirm Password</label>
          <input type="password" value={form.confirm} onChange={e=>set('confirm',e.target.value)}
            placeholder="Re-enter your password"
            onKeyDown={e=>e.key==='Enter'&&handleSubmit()}/>
          {errors.confirm && <div className="err-msg">{errors.confirm}</div>}
        </div>

        <div className="role-label">Register As</div>
        <div className="roles">
          <button className={`role-btn${form.role==='USER'?' active':''}`} onClick={()=>set('role','USER')}>
            <span className="ri">👤</span>User
          </button>
          <button className={`role-btn${form.role==='ORGANIZER'?' active':''}`} onClick={()=>set('role','ORGANIZER')}>
            <span className="ri">🎪</span>Organizer
          </button>
        </div>

        <button className="auth-btn" onClick={handleSubmit} disabled={loading}>
          {loading ? 'Creating account...' : 'Register'}
        </button>
        <p className="auth-switch">Already registered? <Link to="/login">Login here</Link></p>
      </div>
    </div>
  );
}
