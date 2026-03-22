import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { eventAPI, bookingAPI } from '../services/api';
import toast from 'react-hot-toast';
import './MyBookingsPage.css';

export default function AttendeesPage() {
  const location = useLocation();
  const [events,    setEvents]    = useState([]);
  const [selEventId, setSelEventId] = useState(location.state?.eventId || '');
  const [attendees, setAttendees] = useState([]);
  const [loading,   setLoading]   = useState(false);
  const [evLoading, setEvLoading] = useState(true);

  useEffect(() => {
    eventAPI.getMyEvents()
      .then(r => { setEvents(r.data.data || []); })
      .catch(() => toast.error('Failed to load events'))
      .finally(() => setEvLoading(false));
  }, []);

  useEffect(() => {
    if (!selEventId) { setAttendees([]); return; }
    setLoading(true);
    bookingAPI.getByEvent(selEventId)
      .then(r => setAttendees(r.data.data || []))
      .catch(() => toast.error('Failed to load attendees'))
      .finally(() => setLoading(false));
  }, [selEventId]);

  const selEvent = events.find(e => String(e.id) === String(selEventId));

  const initials = (name) => name?.split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2) || '?';
  const gradients = [
    'linear-gradient(135deg,#6366f1,#22c55e)',
    'linear-gradient(135deg,#f59e0b,#ef4444)',
    'linear-gradient(135deg,#22c55e,#06b6d4)',
    'linear-gradient(135deg,#a855f7,#6366f1)',
    'linear-gradient(135deg,#3b82f6,#8b5cf6)',
  ];

  if (evLoading) return <div className="loading"><div className="spinner"/></div>;

  return (
    <div>
      {/* Event selector */}
      <div style={{marginBottom:20}}>
        <label style={{display:'block',fontSize:'.75rem',fontWeight:600,color:'var(--muted2)',textTransform:'uppercase',letterSpacing:'.07em',marginBottom:8}}>
          Select Event
        </label>
        <select
          style={{background:'var(--input)',border:'1.5px solid var(--border)',borderRadius:11,padding:'12px 16px',color:'var(--text)',fontSize:'.9rem',fontFamily:'inherit',outline:'none',width:'100%',maxWidth:500,cursor:'pointer'}}
          value={selEventId}
          onChange={e => setSelEventId(e.target.value)}
        >
          <option value="">-- Choose an event --</option>
          {events.map(ev => (
            <option key={ev.id} value={ev.id}>{ev.title} ({ev.eventDate?.split('T')[0]})</option>
          ))}
        </select>
      </div>

      {selEvent && (
        <div style={{background:'var(--card)',border:'1px solid var(--border)',borderRadius:14,padding:'16px 20px',marginBottom:20,display:'flex',alignItems:'center',justifyContent:'space-between'}}>
          <div>
            <div style={{fontFamily:"'Syne',sans-serif",fontWeight:700}}>{selEvent.title}</div>
            <div style={{color:'var(--muted2)',fontSize:'.82rem',marginTop:3}}>
              📅 {selEvent.eventDate?.split('T')[0]} · 📍 {selEvent.venue}
            </div>
          </div>
          <div style={{display:'flex',gap:12}}>
            <div style={{textAlign:'center'}}>
              <div style={{fontFamily:"'Syne',sans-serif",fontWeight:800,fontSize:'1.4rem',color:'var(--green)'}}>{attendees.length}</div>
              <div style={{fontSize:'.72rem',color:'var(--muted2)'}}>Registered</div>
            </div>
            <div style={{textAlign:'center'}}>
              <div style={{fontFamily:"'Syne',sans-serif",fontWeight:800,fontSize:'1.4rem',color:'var(--accent)'}}>{selEvent.availableSeats}</div>
              <div style={{fontSize:'.72rem',color:'var(--muted2)'}}>Seats Left</div>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="loading"><div className="spinner"/></div>
      ) : !selEventId ? (
        <div style={{textAlign:'center',padding:'60px',color:'var(--muted2)'}}>
          <div style={{fontSize:'3rem',marginBottom:12}}>👥</div>
          <div>Select an event above to see attendees</div>
        </div>
      ) : attendees.length === 0 ? (
        <div style={{textAlign:'center',padding:'60px',color:'var(--muted2)'}}>
          <div style={{fontSize:'3rem',marginBottom:12}}>🎫</div>
          <div>No attendees registered yet for this event.</div>
        </div>
      ) : (
        <div className="table-wrap">
          <div className="table-head">
            <div style={{flex:2}} className="th">Attendee</div>
            <div style={{flex:2}} className="th">Email</div>
            <div style={{flex:1.5}} className="th">Seat</div>
            <div style={{flex:1}} className="th">Amount</div>
            <div style={{flex:1}} className="th">Status</div>
          </div>
          {attendees.map((b, idx) => (
            <div className="table-row" key={b.id}>
              <div style={{flex:2,display:'flex',alignItems:'center',gap:10}}>
                <div style={{width:34,height:34,borderRadius:'50%',background:gradients[idx%gradients.length],display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700,fontSize:'.8rem',color:'#fff',flexShrink:0}}>
                  {initials(b.userName)}
                </div>
                <span style={{fontWeight:600,fontSize:'.875rem'}}>{b.userName}</span>
              </div>
              <div style={{flex:2,fontSize:'.8rem',color:'var(--muted2)'}}>{b.userEmail}</div>
              <div style={{flex:1.5}}>
                <span style={{fontSize:'.73rem',fontWeight:700,padding:'3px 8px',borderRadius:6,background:'rgba(99,102,241,.1)',color:'#818cf8',border:'1px solid rgba(99,102,241,.2)'}}>
                  {b.seatNumber || `${b.numberOfTickets} seat(s)`}
                </span>
              </div>
              <div style={{flex:1,fontWeight:700,color:'var(--green)',fontSize:'.85rem'}}>
                ₹{b.payment?.amount || '—'}
              </div>
              <div style={{flex:1}}>
                <span className={`event-badge ${b.status==='CONFIRMED'?'badge-green':b.status==='PENDING'?'badge-yellow':'badge-red'}`}>
                  {b.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
