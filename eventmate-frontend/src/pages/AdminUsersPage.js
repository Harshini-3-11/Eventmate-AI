import React, { useState, useEffect } from 'react';
import { adminAPI } from '../services/api';
import toast from 'react-hot-toast';
import './MyBookingsPage.css';

export default function AdminUsersPage() {
  const [users,   setUsers]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [search,  setSearch]  = useState('');

  useEffect(() => {
    adminAPI.getUsers()
      .then(r => setUsers((r.data.data || []).filter(u => u.role === 'USER')))
      .catch(() => toast.error('Failed to load users'))
      .finally(() => setLoading(false));
  }, []);

  const del = async (id) => {
    if (!window.confirm('Delete this user? This cannot be undone.')) return;
    try {
      await adminAPI.deleteUser(id);
      setUsers(prev => prev.filter(u => u.id !== id));
      toast.success('User deleted');
    } catch(err) { toast.error(err.response?.data?.message || 'Failed to delete'); }
  };

  const initials = (name) => name?.split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2) || 'U';
  const gradients = [
    'linear-gradient(135deg,#6366f1,#22c55e)',
    'linear-gradient(135deg,#f59e0b,#ef4444)',
    'linear-gradient(135deg,#22c55e,#06b6d4)',
    'linear-gradient(135deg,#a855f7,#6366f1)',
    'linear-gradient(135deg,#3b82f6,#8b5cf6)',
  ];

  const filtered = users.filter(u =>
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div className="loading"><div className="spinner"/></div>;

  return (
    <div>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:20,gap:16}}>
        <span style={{color:'var(--muted2)',fontSize:'.875rem'}}>{users.length} user{users.length!==1?'s':''} registered</span>
        <input value={search} onChange={e=>setSearch(e.target.value)}
          placeholder="Search by name or email..."
          style={{background:'var(--input)',border:'1.5px solid var(--border)',borderRadius:10,padding:'10px 14px',color:'var(--text)',fontSize:'.85rem',fontFamily:'inherit',outline:'none',width:280}}/>
      </div>

      <div className="table-wrap">
        <div className="table-head">
          <div style={{flex:2.5}} className="th">User</div>
          <div style={{flex:2}}   className="th">Email</div>
          <div style={{flex:1}}   className="th">Status</div>
          <div style={{flex:1}}   className="th">Phone</div>
          <div style={{flex:1}}   className="th">Joined</div>
          <div style={{flex:.8,textAlign:'right'}} className="th">Actions</div>
        </div>
        {filtered.length === 0 ? (
          <div style={{padding:'40px',textAlign:'center',color:'var(--muted2)'}}>No users found</div>
        ) : filtered.map((u, idx) => (
          <div className="table-row" key={u.id}>
            <div style={{flex:2.5,display:'flex',alignItems:'center',gap:10}}>
              <div style={{width:34,height:34,borderRadius:'50%',background:gradients[idx%gradients.length],display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700,fontSize:'.8rem',color:'#fff',flexShrink:0}}>
                {initials(u.name)}
              </div>
              <span style={{fontWeight:600,fontSize:'.875rem'}}>{u.name}</span>
            </div>
            <div style={{flex:2,fontSize:'.8rem',color:'var(--muted2)'}}>{u.email}</div>
            <div style={{flex:1}}>
              <span className={`event-badge ${u.enabled ? 'badge-green' : 'badge-red'}`}>
                {u.enabled ? 'Active' : 'Disabled'}
              </span>
            </div>
            <div style={{flex:1,fontSize:'.8rem',color:'var(--muted2)'}}>{u.phone || '—'}</div>
            <div style={{flex:1,fontSize:'.78rem',color:'var(--muted2)'}}>{u.createdAt?.split('T')[0] || '—'}</div>
            <div style={{flex:.8,display:'flex',justifyContent:'flex-end'}}>
              <button style={{fontSize:'.72rem',padding:'5px 10px',background:'rgba(239,68,68,.12)',color:'var(--red)',border:'1px solid rgba(239,68,68,.25)',borderRadius:8,cursor:'pointer',fontFamily:'inherit'}}
                onClick={()=>del(u.id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
