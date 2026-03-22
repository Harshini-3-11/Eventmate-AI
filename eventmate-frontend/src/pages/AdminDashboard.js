import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminAPI } from '../services/api';
import toast from 'react-hot-toast';
import './DashboardPage.css';
import './MyBookingsPage.css';

export default function AdminDashboard() {
  const [stats,    setStats]    = useState(null);
  const [events,   setEvents]   = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const navigate = useNavigate();

  const load = () => {
    Promise.allSettled([
      adminAPI.getDashboard(),
      adminAPI.getAllEvents(),
      adminAPI.getAllBookings(),
    ]).then(([sRes, eRes, bRes]) => {
      if (sRes.status === 'fulfilled') setStats(sRes.value.data.data);
      if (eRes.status === 'fulfilled') setEvents(eRes.value.data.data || []);
      if (bRes.status === 'fulfilled') setBookings(bRes.value.data.data || []);
    }).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleApprove = async (id, action) => {
    try {
      await adminAPI.approveEvent(id, action);
      toast.success(action === 'approve' ? 'Event approved! ✅' : 'Event rejected');
      load();
    } catch(err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  if (loading) return <div className="loading"><div className="spinner"/></div>;

  const revenue = bookings
    .filter(b => b.payment?.status === 'SUCCESS')
    .reduce((sum, b) => sum + (b.payment?.amount || 0), 0);

  const pending   = events.filter(e => e.status === 'PENDING_APPROVAL');
  const approved  = events.filter(e => e.status === 'APPROVED' || e.status === 'UPCOMING' || e.status === 'ONGOING');
  const cancelled = events.filter(e => e.status === 'CANCELLED');
  const recent    = [...bookings].reverse().slice(0, 5);

  const total = events.length || 1;
  const approvalAccuracy = Math.round((approved.length / total) * 100);

  return (
    <div>
      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-val">{stats?.totalUsers ?? 0}</div>
          <div className="stat-label">Total Users</div>
          <div className="stat-change up">↑ All roles</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🎫</div>
          <div className="stat-val">{stats?.totalBookings ?? 0}</div>
          <div className="stat-label">Total Bookings</div>
          <div className="stat-change up">↑ All time</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">💰</div>
          <div className="stat-val">₹{revenue.toFixed(0)}</div>
          <div className="stat-label">Total Revenue</div>
          <div className="stat-change up">↑ Paid bookings</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-val">{approvalAccuracy}%</div>
          <div className="stat-label">Approval Accuracy</div>
          <div className="stat-change up">↑ Approved/Total</div>
        </div>
      </div>

      {/* Event Status Monitoring */}
      <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:14,marginBottom:28}}>
        <div style={{background:'rgba(34,197,94,.08)',border:'1px solid rgba(34,197,94,.2)',borderRadius:14,padding:'18px 20px',textAlign:'center'}}>
          <div style={{fontSize:'1.8rem',fontFamily:"'Syne',sans-serif",fontWeight:800,color:'var(--green)'}}>{approved.length}</div>
          <div style={{fontSize:'.8rem',color:'var(--muted2)',marginTop:4}}>✅ Approved Events</div>
        </div>
        <div style={{background:'rgba(245,158,11,.08)',border:'1px solid rgba(245,158,11,.2)',borderRadius:14,padding:'18px 20px',textAlign:'center'}}>
          <div style={{fontSize:'1.8rem',fontFamily:"'Syne',sans-serif",fontWeight:800,color:'var(--yellow)'}}>{pending.length}</div>
          <div style={{fontSize:'.8rem',color:'var(--muted2)',marginTop:4}}>⏳ Pending Approval</div>
        </div>
        <div style={{background:'rgba(239,68,68,.08)',border:'1px solid rgba(239,68,68,.2)',borderRadius:14,padding:'18px 20px',textAlign:'center'}}>
          <div style={{fontSize:'1.8rem',fontFamily:"'Syne',sans-serif",fontWeight:800,color:'var(--red)'}}>{cancelled.length}</div>
          <div style={{fontSize:'.8rem',color:'var(--muted2)',marginTop:4}}>❌ Cancelled/Rejected</div>
        </div>
      </div>

      <div className="row2">
        {/* Pending Approvals */}
        <div className="section-card">
          <div className="section-hd">
            <h3>⏳ Pending Event Approvals</h3>
            <button className="see-all" onClick={()=>navigate('/admin/events')}>All Events →</button>
          </div>
          {pending.length === 0 ? (
            <div style={{color:'var(--muted2)',padding:'20px 0',textAlign:'center',fontSize:'.875rem'}}>
              ✅ No events pending approval
            </div>
          ) : pending.map(ev => (
            <div key={ev.id} style={{padding:'12px 0',borderBottom:'1px solid var(--border)',display:'flex',alignItems:'center',gap:12}}>
              <div style={{flex:1}}>
                <div style={{fontWeight:600,fontSize:'.875rem'}}>{ev.title}</div>
                <div style={{color:'var(--muted2)',fontSize:'.76rem',marginTop:2}}>
                  by {ev.organizerName} · {ev.eventDate?.split('T')[0]} · {ev.venue}
                </div>
              </div>
              <button
                style={{padding:'6px 12px',background:'rgba(34,197,94,.15)',color:'var(--green)',border:'1px solid rgba(34,197,94,.3)',borderRadius:8,cursor:'pointer',fontSize:'.76rem',fontWeight:700,fontFamily:'inherit'}}
                onClick={() => handleApprove(ev.id, 'approve')}>
                ✅ Approve
              </button>
              <button
                style={{padding:'6px 12px',background:'rgba(239,68,68,.12)',color:'var(--red)',border:'1px solid rgba(239,68,68,.25)',borderRadius:8,cursor:'pointer',fontSize:'.76rem',fontWeight:700,fontFamily:'inherit'}}
                onClick={() => handleApprove(ev.id, 'reject')}>
                ❌ Reject
              </button>
            </div>
          ))}
        </div>

        {/* Recent Bookings */}
        <div className="section-card">
          <div className="section-hd">
            <h3>Recent Bookings</h3>
            <button className="see-all" onClick={()=>navigate('/admin/users')}>Users →</button>
          </div>
          {recent.length === 0 ? (
            <div style={{color:'var(--muted2)',padding:'20px 0',textAlign:'center'}}>No bookings yet</div>
          ) : recent.map(b => (
            <div className="event-row" key={b.id}>
              <div className="event-thumb" style={{background:'rgba(99,102,241,.12)',fontSize:'1rem'}}>🎫</div>
              <div className="event-info">
                <div className="event-name">{b.userName}</div>
                <div className="event-date">{b.eventTitle} · ₹{b.payment?.amount || '—'}</div>
              </div>
              <span className={`event-badge ${b.status==='CONFIRMED'?'badge-green':b.status==='PENDING'?'badge-yellow':'badge-red'}`}>
                {b.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
