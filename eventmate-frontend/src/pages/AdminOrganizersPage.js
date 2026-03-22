import React, { useState, useEffect } from 'react';
import { adminAPI } from '../services/api';
import toast from 'react-hot-toast';
import './MyBookingsPage.css';

export default function AdminOrganizersPage() {
  const [organizers, setOrganizers] = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [search,     setSearch]     = useState('');

  useEffect(() => {
    adminAPI.getUsers()
      .then(r => setOrganizers((r.data.data || []).filter(u => u.role === 'ORGANIZER')))
      .catch(() => toast.error('Failed to load organizers'))
      .finally(() => setLoading(false));
  }, []);

  const del = async (id) => {
    if (!window.confirm('Delete this organizer? All their events may be affected.')) return;
    try {
      await adminAPI.deleteUser(id);
      setOrganizers(prev => prev.filter(u => u.id !== id));
      toast.success('Organizer deleted');
    } catch(err) { toast.error(err.response?.data?.message || 'Failed to delete'); }
  };

  const initials = (name) => name?.split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2) || 'OR';
  const gradients = [
    'linear-gradient(135deg,#6366f1,#a855f7)',
    'linear-gradient(135deg,#3b82f6,#6366f1)',
    'linear-gradient(135deg,#8b5cf6,#6366f1)',
    'linear-gradient(135deg,#a855f7,#ec4899)',
    'linear-gradient(135deg,#6366f1,#3b82f6)',
  ];

  const filtered = organizers.filter(u =>
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div className="loading"><div className="spinner"/></div>;

  return (
    <div>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:20,gap:16}}>
        <span style={{color:'var(--muted2)',fontSize:'.875rem'}}>{organizers.length} organizer{organizers.length!==1?'s':''} registered</span>
        <input value={search} onChange={e=>setSearch(e.target.value)}
          placeholder="Search organizers..."
          style={{background:'var(--input)',border:'1.5px solid var(--border)',borderRadius:10,padding:'10px 14px',color:'var(--text)',fontSize:'.85rem',fontFamily:'inherit',outline:'none',width:260}}/>
      </div>

      {filtered.length === 0 ? (
        <div style={{textAlign:'center',padding:'60px',color:'var(--muted2)'}}>
          <div style={{fontSize:'3rem',marginBottom:12}}>🎪</div>
          <div>No organizers found</div>
        </div>
      ) : (
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))',gap:16}}>
          {filtered.map((u, idx) => (
            <div key={u.id} style={{background:'var(--card)',border:'1.5px solid var(--border)',borderRadius:14,padding:20,transition:'all .18s'}}
              onMouseEnter={e=>{ e.currentTarget.style.borderColor='#6366f1'; e.currentTarget.style.transform='translateY(-2px)'; }}
              onMouseLeave={e=>{ e.currentTarget.style.borderColor='var(--border)'; e.currentTarget.style.transform='none'; }}>
              {/* Avatar + name */}
              <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:16}}>
                <div style={{width:46,height:46,borderRadius:'50%',background:gradients[idx%gradients.length],display:'flex',alignItems:'center',justifyContent:'center',fontWeight:800,fontSize:'.9rem',color:'#fff',flexShrink:0}}>
                  {initials(u.name)}
                </div>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontWeight:700,fontSize:'.95rem',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{u.name}</div>
                  <span style={{display:'inline-block',padding:'2px 10px',borderRadius:20,fontSize:'.72rem',fontWeight:700,background:'rgba(99,102,241,.15)',color:'#a5b4fc',marginTop:2}}>
                    🎪 ORGANIZER
                  </span>
                </div>
              </div>

              {/* Details */}
              <div style={{display:'flex',flexDirection:'column',gap:8,marginBottom:16}}>
                {[
                  ['📧', u.email],
                  ['📞', u.phone || 'Phone not provided'],
                  ['📅', u.createdAt ? `Joined ${u.createdAt.split('T')[0]}` : 'N/A'],
                  ['✅', u.enabled ? 'Active Account' : 'Disabled Account'],
                ].map(([icon, val]) => (
                  <div key={icon} style={{display:'flex',alignItems:'center',gap:8,fontSize:'.8rem',color:'var(--muted2)'}}>
                    <span>{icon}</span><span>{val}</span>
                  </div>
                ))}
              </div>

              <button
                style={{width:'100%',padding:'8px',background:'rgba(239,68,68,.12)',color:'var(--red)',border:'1px solid rgba(239,68,68,.25)',borderRadius:9,cursor:'pointer',fontSize:'.8rem',fontFamily:'inherit',fontWeight:600}}
                onClick={()=>del(u.id)}>
                Delete Organizer
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
