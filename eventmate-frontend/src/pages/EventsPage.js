import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { eventAPI } from '../services/api';
import toast from 'react-hot-toast';
import './EventsPage.css';

const EMOJI_MAP = { MUSIC:'🎵', TECH:'💻', FOOD:'🍽️', SPORTS:'🏃', ART:'🎨', COMEDY:'😂', OTHER:'🎭' };
const BG_MAP   = { MUSIC:'rgba(34,197,94,.15)', TECH:'rgba(99,102,241,.15)', FOOD:'rgba(245,158,11,.15)', SPORTS:'rgba(16,185,129,.15)', ART:'rgba(168,85,247,.15)', COMEDY:'rgba(239,68,68,.15)', OTHER:'rgba(99,102,241,.15)' };

export default function EventsPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    eventAPI.getAll()
      .then(r => setEvents(r.data.data || []))
      .catch(() => toast.error('Failed to load events'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading"><div className="spinner"/></div>;

  return (
    <div>
      <div className="events-toolbar">
        <span className="events-count">{events.length} event{events.length !== 1 ? 's' : ''} available</span>
      </div>
      <div className="events-grid">
        {events.map(ev => {
          const emoji = EMOJI_MAP[ev.category] || '🎭';
          const bg    = BG_MAP[ev.category]    || BG_MAP.OTHER;
          const price = ev.normalPrice > 0 ? `₹${ev.normalPrice}+` : (ev.vipPrice > 0 ? `₹${ev.vipPrice}` : 'Free');
          return (
            <div className="ev-card" key={ev.id}>
              <div className="ev-banner" style={{background:`linear-gradient(135deg,${bg},transparent)`}}>
                {emoji}
              </div>
              <div className="ev-body">
                <div className="ev-title">{ev.title}</div>
                <div className="ev-meta">📅 {ev.eventDate?.split('T')[0]} · 📍 {ev.venue}</div>
                <div style={{fontSize:'.76rem',color:'var(--muted2)',marginBottom:10}}>
                  💺 {ev.availableSeats ?? ev.totalCapacity ?? 0} seats available
                </div>
                <div className="ev-footer">
                  <div className="ev-price">{price}</div>
                  <button className="btn-sm btn-sm-green" onClick={() => navigate(`/events/${ev.id}`)}>
                    Book Now
                  </button>
                </div>
              </div>
            </div>
          );
        })}
        {events.length === 0 && (
          <div style={{gridColumn:'1/-1',textAlign:'center',padding:'60px',color:'var(--muted2)'}}>
            <div style={{fontSize:'3rem',marginBottom:12}}>🎉</div>
            <div style={{fontWeight:600,marginBottom:6}}>No events yet</div>
            <div style={{fontSize:'.85rem'}}>Check back soon or ask an organizer to create events.</div>
          </div>
        )}
      </div>
    </div>
  );
}
