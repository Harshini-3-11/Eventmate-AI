import React, { useState, useEffect } from 'react';
import { notificationAPI } from '../services/api';
import toast from 'react-hot-toast';
import './RemindersPage.css';

const TYPE_EMOJI  = { BOOKING_CONFIRMATION:'🎫', PAYMENT_SUCCESS:'✅', EVENT_REMINDER:'🔔', EVENT_CANCELLED:'❌', GENERAL:'📢' };
const TYPE_BADGE  = { BOOKING_CONFIRMATION:'badge-green', PAYMENT_SUCCESS:'badge-green', EVENT_REMINDER:'badge-yellow', EVENT_CANCELLED:'badge-red', GENERAL:'badge-blue' };
const TYPE_LABEL  = { BOOKING_CONFIRMATION:'Booking', PAYMENT_SUCCESS:'Payment', EVENT_REMINDER:'Reminder', EVENT_CANCELLED:'Cancelled', GENERAL:'Info' };
const TYPE_DOT    = { BOOKING_CONFIRMATION:'var(--green)', PAYMENT_SUCCESS:'var(--green)', EVENT_REMINDER:'var(--yellow)', EVENT_CANCELLED:'var(--red)', GENERAL:'var(--accent)' };

export default function RemindersPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    notificationAPI.getAll()
      .then(r => setNotifications(r.data.data || []))
      .catch(() => toast.error('Failed to load notifications'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const markRead = async (id) => {
    try {
      await notificationAPI.markRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? {...n, isRead: true} : n));
    } catch {}
  };

  const markAllRead = async () => {
    try {
      await notificationAPI.markAllRead();
      setNotifications(prev => prev.map(n => ({...n, isRead: true})));
      toast.success('All notifications marked as read');
    } catch { toast.error('Failed to mark all as read'); }
  };

  const unread = notifications.filter(n => !n.isRead).length;

  if (loading) return <div className="loading"><div className="spinner"/></div>;

  return (
    <div>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:20}}>
        <span style={{color:'var(--muted2)',fontSize:'.875rem'}}>
          {unread > 0 ? `${unread} unread notification${unread > 1 ? 's' : ''}` : `${notifications.length} notification${notifications.length !== 1 ? 's' : ''}`}
        </span>
        {unread > 0 && (
          <button className="btn-sm btn-sm-outline" onClick={markAllRead}>✓ Mark all as read</button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div style={{textAlign:'center',padding:'60px 20px',color:'var(--muted2)'}}>
          <div style={{fontSize:'3rem',marginBottom:12}}>🔔</div>
          <div style={{fontWeight:600,marginBottom:6}}>No notifications yet</div>
          <div style={{fontSize:'.85rem'}}>Notifications will appear here when you book events, make payments, or receive updates.</div>
        </div>
      ) : notifications.map(n => (
        <div
          className="rem-card"
          key={n.id}
          style={{opacity: n.isRead ? 0.7 : 1, cursor: n.isRead ? 'default' : 'pointer'}}
          onClick={() => !n.isRead && markRead(n.id)}
        >
          <div className="rem-emoji">{TYPE_EMOJI[n.type] || '🔔'}</div>
          <div className="rem-info">
            <div className="rem-title" style={{fontWeight: n.isRead ? 500 : 700}}>{n.title}</div>
            <div className="rem-date">{n.message}</div>
            {n.createdAt && (
              <div style={{fontSize:'.71rem',color:'var(--muted)',marginTop:3}}>
                {new Date(n.createdAt).toLocaleString('en-IN', {day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})}
              </div>
            )}
          </div>
          <div style={{display:'flex',flexDirection:'column',alignItems:'flex-end',gap:6}}>
            <span className={`event-badge ${TYPE_BADGE[n.type] || 'badge-blue'}`}>{TYPE_LABEL[n.type] || 'Info'}</span>
            {!n.isRead && <span style={{width:8,height:8,borderRadius:'50%',background:'var(--green)',display:'block'}}/>}
          </div>
        </div>
      ))}
    </div>
  );
}
