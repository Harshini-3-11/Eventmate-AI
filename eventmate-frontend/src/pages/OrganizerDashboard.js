import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { eventAPI, bookingAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './DashboardPage.css';

export default function OrganizerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [events,   setEvents]   = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [totalBookings, setTotalBookings] = useState(0);

  useEffect(() => {
    eventAPI.getMyEvents()
      .then(async r => {
        const evs = r.data.data || [];
        setEvents(evs);
        // count total attendees across all events
        let count = 0;
        for (const ev of evs) {
          try {
            const b = await bookingAPI.getByEvent(ev.id);
            count += (b.data.data || []).length;
          } catch {}
        }
        setTotalBookings(count);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading"><div className="spinner"/></div>;

  return (
    <div>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">🎉</div>
          <div className="stat-val">{events.length}</div>
          <div className="stat-label">My Events</div>
          <div className="stat-change up">↑ Total created</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-val">{totalBookings}</div>
          <div className="stat-label">Total Attendees</div>
          <div className="stat-change up">↑ Across all events</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-val">{events.filter(e=>e.status==='ACTIVE'||e.status==='UPCOMING').length}</div>
          <div className="stat-label">Active Events</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">💺</div>
          <div className="stat-val">{events.reduce((s,e)=>s+(e.totalCapacity||0),0)}</div>
          <div className="stat-label">Total Seats</div>
        </div>
      </div>

      <div className="section-card">
        <div className="section-hd">
          <h3>My Events</h3>
          <button className="see-all" onClick={()=>navigate('/create-event')}>+ Create New</button>
        </div>
        {events.length === 0 ? (
          <div style={{textAlign:'center',padding:'30px',color:'var(--muted2)'}}>
            <div style={{fontSize:'2.5rem',marginBottom:10}}>🎉</div>
            <div style={{marginBottom:12}}>You haven't created any events yet.</div>
            <button className="btn-sm btn-sm-green" onClick={()=>navigate('/create-event')}>Create First Event</button>
          </div>
        ) : events.map(ev => (
          <div className="event-row" key={ev.id}>
            <div className="event-thumb" style={{background:'rgba(34,197,94,.12)',fontSize:'1.2rem'}}>🎉</div>
            <div className="event-info">
              <div className="event-name">{ev.title}</div>
              <div className="event-date">📅 {ev.eventDate?.split('T')[0]} · 📍 {ev.venue} · {ev.availableSeats} seats left</div>
            </div>
            <button className="btn-sm btn-sm-outline" onClick={()=>navigate('/organizer/attendees',{state:{eventId:ev.id,eventTitle:ev.title}})}>
              👥 Attendees
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
