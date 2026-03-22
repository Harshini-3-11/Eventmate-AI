import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { bookingAPI, eventAPI } from '../services/api';
import './DashboardPage.css';

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [events,   setEvents]   = useState([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    Promise.allSettled([
      bookingAPI.getMy(),
      eventAPI.getAll(),
    ]).then(([bRes, eRes]) => {
      if (bRes.status==='fulfilled') setBookings(bRes.value.data.data || []);
      if (eRes.status==='fulfilled') setEvents(eRes.value.data.data || []);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading"><div className="spinner"/></div>;

  const totalSeats    = bookings.reduce((sum,b) => sum + (b.numberOfTickets||0), 0);
  const confirmed     = bookings.filter(b=>b.status==='CONFIRMED').length;
  const upcomingEvents = events.slice(0, 4);
  const recentBookings = [...bookings].reverse().slice(0, 3);

  const CAT_BADGE = {MUSIC:'badge-green',TECH:'badge-blue',FOOD:'badge-yellow',SPORTS:'badge-green',ART:'badge-gold',OTHER:'badge-blue'};

  return (
    <div>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">🎫</div>
          <div className="stat-val">{bookings.length}</div>
          <div className="stat-label">Total Bookings</div>
          <div className="stat-change up">↑ All time</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-val">{confirmed}</div>
          <div className="stat-label">Confirmed</div>
          <div className="stat-change up">↑ Active</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🎉</div>
          <div className="stat-val">{events.length}</div>
          <div className="stat-label">Available Events</div>
          <div className="stat-change up">↑ Open now</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">💺</div>
          <div className="stat-val">{totalSeats}</div>
          <div className="stat-label">Seats Booked</div>
          <div className="stat-change up">↑ Total</div>
        </div>
      </div>

      <div className="row2">
        <div className="section-card">
          <div className="section-hd">
            <h3>Upcoming Events</h3>
            <button className="see-all" onClick={()=>navigate('/events')}>See all →</button>
          </div>
          {upcomingEvents.length === 0 ? (
            <div style={{color:'var(--muted2)',padding:'20px 0',textAlign:'center'}}>No events available</div>
          ) : upcomingEvents.map(ev => (
            <div className="event-row" key={ev.id} style={{cursor:'pointer'}} onClick={()=>navigate(`/events/${ev.id}`)}>
              <div className="event-thumb" style={{background:'rgba(34,197,94,.12)',fontSize:'1.1rem'}}>🎉</div>
              <div className="event-info">
                <div className="event-name">{ev.title}</div>
                <div className="event-date">📅 {ev.eventDate?.split('T')[0]} · 📍 {ev.venue}</div>
              </div>
              <span className={`event-badge ${CAT_BADGE[ev.category]||'badge-blue'}`}>{ev.category}</span>
            </div>
          ))}
        </div>

        <div className="section-card">
          <div className="section-hd">
            <h3>My Recent Bookings</h3>
            <button className="see-all" onClick={()=>navigate('/my-bookings')}>See all →</button>
          </div>
          {recentBookings.length === 0 ? (
            <div style={{color:'var(--muted2)',padding:'20px 0',textAlign:'center',fontSize:'.875rem'}}>
              No bookings yet.{' '}
              <span style={{color:'var(--green)',cursor:'pointer'}} onClick={()=>navigate('/events')}>Browse events →</span>
            </div>
          ) : recentBookings.map(b => (
            <div className="reminder-row" key={b.id}>
              <div className="rdot" style={{background:b.status==='CONFIRMED'?'var(--green)':b.status==='PENDING'?'var(--yellow)':'var(--red)'}}/>
              <div style={{flex:1}}>
                <div style={{fontSize:'.845rem',fontWeight:600}}>{b.eventTitle}</div>
                <div className="reminder-time">{b.seatNumber || `${b.numberOfTickets} seat(s)`} · {b.status}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
