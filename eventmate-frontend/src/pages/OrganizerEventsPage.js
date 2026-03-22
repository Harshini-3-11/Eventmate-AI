import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { eventAPI } from '../services/api';
import toast from 'react-hot-toast';
import './EventsPage.css';
import './MyBookingsPage.css';

const EMOJI_MAP = { MUSIC:'🎵', TECH:'💻', FOOD:'🍽️', SPORTS:'🏃', ART:'🎨', BUSINESS:'💼', EDUCATION:'📚', OTHER:'🎭' };

const STATUS_BADGE = {
  PENDING_APPROVAL: 'badge-yellow',
  APPROVED: 'badge-green',
  UPCOMING: 'badge-blue',
  ONGOING: 'badge-green',
  COMPLETED: 'badge-blue',
  CANCELLED: 'badge-red',
};

export default function OrganizerEventsPage() {
  const [events,  setEvents]  = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    eventAPI.getMyEvents()
      .then(r => setEvents(r.data.data || []))
      .catch(() => toast.error('Failed to load events'))
      .finally(() => setLoading(false));
  }, []);

  const del = async (e, id) => {
    e.stopPropagation();
    if (!window.confirm('Delete this event?')) return;
    try { await eventAPI.delete(id); setEvents(p=>p.filter(ev=>ev.id!==id)); toast.success('Event deleted'); }
    catch(err) { toast.error(err.response?.data?.message || 'Failed to delete'); }
  };

  if (loading) return <div className="loading"><div className="spinner"/></div>;

  return (
    <div>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:20}}>
        <span style={{color:'var(--muted2)',fontSize:'.875rem'}}>{events.length} event{events.length!==1?'s':''} created</span>
        <button className="btn-sm btn-sm-green" onClick={()=>navigate('/create-event')}>+ Create Event</button>
      </div>

      {events.length === 0 ? (
        <div style={{textAlign:'center',padding:'60px',color:'var(--muted2)'}}>
          <div style={{fontSize:'3rem',marginBottom:12}}>🎉</div>
          <div style={{marginBottom:16}}>No events yet. Create your first event!</div>
          <button className="btn-sm btn-sm-green" onClick={()=>navigate('/create-event')}>Create Event</button>
        </div>
      ) : (
        <div style={{display:'grid',gap:14}}>
          {events.map(ev => (
            <div key={ev.id}
              onClick={()=>navigate(`/events/${ev.id}`)}
              style={{background:'var(--card)',border:'1.5px solid var(--border)',borderRadius:14,padding:'16px 20px',cursor:'pointer',transition:'all .18s',display:'flex',alignItems:'center',gap:14}}
              onMouseEnter={e=>{ e.currentTarget.style.borderColor='var(--green)'; e.currentTarget.style.transform='translateY(-2px)'; }}
              onMouseLeave={e=>{ e.currentTarget.style.borderColor='var(--border)'; e.currentTarget.style.transform='none'; }}
            >
              {/* Icon */}
              <div style={{width:48,height:48,borderRadius:12,background:'rgba(99,102,241,.12)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'1.5rem',flexShrink:0}}>
                {EMOJI_MAP[ev.category]||'🎉'}
              </div>

              {/* Info */}
              <div style={{flex:1,minWidth:0}}>
                <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:4}}>
                  <div style={{fontWeight:700,fontSize:'.95rem',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{ev.title}</div>
                  <span className={`event-badge ${STATUS_BADGE[ev.status]||'badge-blue'}`} style={{flexShrink:0}}>
                    {ev.status?.replace('_',' ')}
                  </span>
                </div>
                <div style={{color:'var(--muted2)',fontSize:'.8rem',display:'flex',gap:12,flexWrap:'wrap'}}>
                  <span>📅 {ev.eventDate?.split('T')[0]}</span>
                  <span>📍 {ev.venue}</span>
                  <span>🎟️ {ev.availableSeats}/{ev.totalCapacity} seats</span>
                  {ev.averageRating && <span>⭐ {ev.averageRating.toFixed(1)}</span>}
                </div>
                {ev.status === 'PENDING_APPROVAL' && (
                  <div style={{marginTop:6,fontSize:'.75rem',color:'#f59e0b',background:'rgba(245,158,11,.08)',display:'inline-block',padding:'2px 8px',borderRadius:6}}>
                    ⏳ Waiting for admin approval
                  </div>
                )}
              </div>

              {/* Actions */}
              <div style={{display:'flex',gap:8,flexShrink:0}} onClick={e=>e.stopPropagation()}>
                <button className="btn-sm btn-sm-outline" style={{fontSize:'.72rem',padding:'5px 10px'}}
                  onClick={e=>{ e.stopPropagation(); navigate('/organizer/attendees',{state:{eventId:ev.id,eventTitle:ev.title}}); }}>
                  👥 Attendees
                </button>
                <button style={{fontSize:'.72rem',padding:'5px 10px',background:'rgba(239,68,68,.12)',color:'var(--red)',border:'1px solid rgba(239,68,68,.25)',borderRadius:8,cursor:'pointer',fontFamily:'inherit'}}
                  onClick={e=>del(e,ev.id)}>
                  Delete
                </button>
              </div>

              <div style={{color:'var(--muted)',fontSize:'1.1rem',flexShrink:0}}>›</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
