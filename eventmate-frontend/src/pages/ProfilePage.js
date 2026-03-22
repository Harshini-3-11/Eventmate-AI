import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { userAPI } from '../services/api';
import toast from 'react-hot-toast';
import './ProfilePage.css';

export default function ProfilePage() {
  const { user, logout, setUser } = useAuth();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [saving,  setSaving]  = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', password: '' });

  useEffect(() => {
    if (user) setForm({ name: user.name || '', phone: user.phone || '', password: '' });
  }, [user]);

  const initials = user?.name?.split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2) || 'U';
  const roleColor = user?.role === 'ADMIN' ? 'var(--red)' : user?.role === 'ORGANIZER' ? '#6366f1' : 'var(--green)';

  const handleSave = async () => {
    if (!form.name.trim()) { toast.error('Name is required'); return; }
    if (form.password && form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setSaving(true);
    try {
      const payload = { name: form.name, phone: form.phone };
      if (form.password) payload.password = form.password;
      const res = await userAPI.updateProfile(payload);
      const updated = res.data.data;
      // Merge into stored user
      const merged = { ...user, name: updated.name, phone: updated.phone };
      localStorage.setItem('user', JSON.stringify(merged));
      if (setUser) setUser(merged);
      toast.success('Profile updated! ✅');
      setEditing(false);
      setForm(f => ({ ...f, password: '' }));
    } catch(err) {
      toast.error(err.response?.data?.message || 'Failed to update');
    } finally { setSaving(false); }
  };

  return (
    <div style={{maxWidth:540}}>
      <div className="profile-card">
        {/* Avatar + name header */}
        <div className="profile-hd">
          <div className="profile-av" style={{background:`linear-gradient(135deg,${roleColor},#6366f1)`}}>{initials}</div>
          <div>
            <div className="profile-name">{user?.name}</div>
            <div className="profile-email">{user?.email}</div>
            <span style={{display:'inline-block',marginTop:8,padding:'3px 12px',borderRadius:20,fontSize:'.75rem',fontWeight:700,background:`${roleColor}22`,color:roleColor,border:`1px solid ${roleColor}44`}}>
              {user?.role}
            </span>
          </div>
        </div>

        {/* Profile fields */}
        {!editing ? (
          <>
            <div className="profile-rows">
              {[
                ['Full Name',  user?.name],
                ['Email',      user?.email],
                ['Role',       user?.role],
                ['Phone',      user?.phone || 'Not provided'],
              ].map(([l,v]) => (
                <div key={l} className="profile-row">
                  <span className="pr-lbl">{l}</span>
                  <span className="pr-val">{v}</span>
                </div>
              ))}
            </div>
            <div style={{display:'flex',gap:10,marginTop:8}}>
              <button className="auth-btn" style={{margin:0,flex:1}} onClick={()=>setEditing(true)}>
                ✏️ Edit Profile
              </button>
              <button className="auth-btn" style={{background:'var(--red)',margin:0,flex:1}}
                onClick={() => { logout(); navigate('/login'); }}>
                ⏻ Logout
              </button>
            </div>
          </>
        ) : (
          <>
            <div style={{display:'flex',flexDirection:'column',gap:14,marginTop:4}}>
              <div>
                <label style={{fontSize:'.78rem',color:'var(--muted2)',fontWeight:600,textTransform:'uppercase',letterSpacing:'.05em',display:'block',marginBottom:6}}>Full Name</label>
                <input
                  value={form.name}
                  onChange={e=>setForm(f=>({...f,name:e.target.value}))}
                  style={{width:'100%',background:'var(--input)',border:'1.5px solid var(--border)',borderRadius:10,padding:'10px 14px',color:'var(--text)',fontSize:'.9rem',fontFamily:'inherit',outline:'none',boxSizing:'border-box'}}
                  onFocus={e=>e.target.style.borderColor='var(--green)'}
                  onBlur={e=>e.target.style.borderColor='var(--border)'}
                />
              </div>
              <div>
                <label style={{fontSize:'.78rem',color:'var(--muted2)',fontWeight:600,textTransform:'uppercase',letterSpacing:'.05em',display:'block',marginBottom:6}}>Email <span style={{color:'var(--muted)',fontWeight:400}}>(cannot change)</span></label>
                <input value={user?.email} disabled
                  style={{width:'100%',background:'var(--card2)',border:'1.5px solid var(--border)',borderRadius:10,padding:'10px 14px',color:'var(--muted)',fontSize:'.9rem',fontFamily:'inherit',outline:'none',boxSizing:'border-box',cursor:'not-allowed'}}/>
              </div>
              <div>
                <label style={{fontSize:'.78rem',color:'var(--muted2)',fontWeight:600,textTransform:'uppercase',letterSpacing:'.05em',display:'block',marginBottom:6}}>Phone</label>
                <input
                  value={form.phone}
                  onChange={e=>setForm(f=>({...f,phone:e.target.value}))}
                  placeholder="Enter phone number"
                  style={{width:'100%',background:'var(--input)',border:'1.5px solid var(--border)',borderRadius:10,padding:'10px 14px',color:'var(--text)',fontSize:'.9rem',fontFamily:'inherit',outline:'none',boxSizing:'border-box'}}
                  onFocus={e=>e.target.style.borderColor='var(--green)'}
                  onBlur={e=>e.target.style.borderColor='var(--border)'}
                />
              </div>
              <div>
                <label style={{fontSize:'.78rem',color:'var(--muted2)',fontWeight:600,textTransform:'uppercase',letterSpacing:'.05em',display:'block',marginBottom:6}}>New Password <span style={{color:'var(--muted)',fontWeight:400}}>(leave blank to keep current)</span></label>
                <input
                  type="password"
                  value={form.password}
                  onChange={e=>setForm(f=>({...f,password:e.target.value}))}
                  placeholder="Min 6 characters"
                  style={{width:'100%',background:'var(--input)',border:'1.5px solid var(--border)',borderRadius:10,padding:'10px 14px',color:'var(--text)',fontSize:'.9rem',fontFamily:'inherit',outline:'none',boxSizing:'border-box'}}
                  onFocus={e=>e.target.style.borderColor='var(--green)'}
                  onBlur={e=>e.target.style.borderColor='var(--border)'}
                />
              </div>
            </div>
            <div style={{display:'flex',gap:10,marginTop:18}}>
              <button className="auth-btn" style={{margin:0,flex:1}} onClick={handleSave} disabled={saving}>
                {saving ? 'Saving...' : '💾 Save Changes'}
              </button>
              <button className="auth-btn" style={{background:'var(--card2)',color:'var(--text)',border:'1.5px solid var(--border)',margin:0,flex:1}}
                onClick={()=>{ setEditing(false); setForm({ name:user?.name||'', phone:user?.phone||'', password:'' }); }}>
                Cancel
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
