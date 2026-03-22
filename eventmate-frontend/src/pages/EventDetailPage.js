import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { eventAPI, reviewAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import './EventDetailPage.css';

export default function EventDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [event,   setEvent]   = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      eventAPI.getById(id),
      reviewAPI.getByEvent(id).catch(() => ({ data: { data: [] } })),
    ]).then(([eRes, rRes]) => {
      setEvent(eRes.data.data);
      setReviews(rRes.data.data || []);
    }).catch(() => toast.error('Failed to load event'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="loading"><div className="spinner"/></div>;
  if (!event)  return <div style={{padding:40,color:'var(--muted2)'}}>Event not found</div>;

  const isFull    = event.availableSeats === 0;
  const isAdmin   = user?.role === 'ADMIN';
  const isOrganizer = user?.role === 'ORGANIZER';
  const avgRating = reviews.length ? (reviews.reduce((s,r)=>s+r.rating,0)/reviews.length).toFixed(1) : null;

  const STATUS_COLOR = {
    PENDING_APPROVAL: '#f59e0b',
    APPROVED: '#22c55e',
    UPCOMING: '#6366f1',
    ONGOING: '#22c55e',
    COMPLETED: '#94a3b8',
    CANCELLED: '#ef4444',
  };

  return (
    <div className="event-detail-wrap">
      {/* Hero */}
      <div className="event-hero">
        {event.imageUrl ? (
          <img src={event.imageUrl} alt={event.title} className="event-hero-img"/>
        ) : (
          <div className="event-hero-placeholder">
            <span style={{fontSize:'4rem'}}>
              {event.category === 'MUSIC' ? '🎵' : event.category === 'TECH' ? '💻' : event.category === 'SPORTS' ? '🏃' : event.category === 'ART' ? '🎨' : event.category === 'FOOD' ? '🍽️' : event.category === 'BUSINESS' ? '💼' : event.category === 'EDUCATION' ? '📚' : '🎭'}
            </span>
          </div>
        )}
        <div className="event-hero-overlay">
          <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:8,flexWrap:'wrap'}}>
            <span style={{background:'rgba(99,102,241,.25)',color:'#a5b4fc',padding:'4px 12px',borderRadius:20,fontSize:'.75rem',fontWeight:600,backdropFilter:'blur(6px)'}}>
              {event.category}
            </span>
            <span style={{background:'rgba(0,0,0,.3)',color:'#fff',padding:'4px 12px',borderRadius:20,fontSize:'.75rem',fontWeight:600,backdropFilter:'blur(6px)',borderLeft:`3px solid ${STATUS_COLOR[event.status]||'#6366f1'}`}}>
              {event.status?.replace('_',' ')}
            </span>
            {avgRating && <span style={{background:'rgba(245,158,11,.2)',color:'#fbbf24',padding:'4px 12px',borderRadius:20,fontSize:'.75rem',fontWeight:600}}>⭐ {avgRating}</span>}
          </div>
          <h1 className="event-hero-title">{event.title}</h1>
          <p style={{color:'rgba(255,255,255,.7)',fontSize:'.9rem',marginTop:4}}>by {event.organizerName}</p>
        </div>
      </div>

      <div className="event-detail-grid">
        {/* Left column */}
        <div>
          <div className="section-card">
            <h3 style={{fontFamily:"'Syne',sans-serif",fontWeight:700,marginBottom:12}}>About This Event</h3>
            <p style={{color:'var(--muted2)',lineHeight:1.7,fontSize:'.9rem'}}>{event.description || 'No description provided.'}</p>
          </div>

          {/* Seat pricing info */}
          {(event.vipCapacity > 0 || event.normalCapacity > 0) && (
            <div className="section-card">
              <h3 style={{fontFamily:"'Syne',sans-serif",fontWeight:700,marginBottom:12}}>Seat Categories</h3>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
                {event.vipCapacity > 0 && (
                  <div style={{background:'rgba(245,158,11,.08)',border:'1px solid rgba(245,158,11,.2)',borderRadius:10,padding:14,textAlign:'center'}}>
                    <div style={{fontSize:'1.4rem',marginBottom:4}}>👑</div>
                    <div style={{fontWeight:700,color:'#fbbf24'}}>VIP</div>
                    <div style={{fontSize:'1.1rem',fontWeight:800,marginTop:4}}>₹{event.vipPrice}</div>
                    <div style={{fontSize:'.75rem',color:'var(--muted2)',marginTop:2}}>{event.vipAvailable ?? event.vipCapacity} available</div>
                  </div>
                )}
                {event.normalCapacity > 0 && (
                  <div style={{background:'rgba(99,102,241,.08)',border:'1px solid rgba(99,102,241,.2)',borderRadius:10,padding:14,textAlign:'center'}}>
                    <div style={{fontSize:'1.4rem',marginBottom:4}}>🎟️</div>
                    <div style={{fontWeight:700,color:'#a5b4fc'}}>Normal</div>
                    <div style={{fontSize:'1.1rem',fontWeight:800,marginTop:4}}>₹{event.normalPrice || event.price}</div>
                    <div style={{fontSize:'.75rem',color:'var(--muted2)',marginTop:2}}>{event.normalAvailable ?? event.normalCapacity} available</div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Reviews Section */}
          <div className="section-card">
            <div style={{fontFamily:"'Syne',sans-serif",fontWeight:700,marginBottom:14,display:'flex',alignItems:'center',gap:10}}>
              Reviews ({reviews.length})
              {avgRating && <span style={{background:'rgba(245,158,11,.15)',color:'#fbbf24',padding:'2px 10px',borderRadius:20,fontSize:'.8rem'}}>⭐ {avgRating} avg</span>}
            </div>
            {reviews.length === 0 ? (
              <div style={{textAlign:'center',padding:'20px 0',color:'var(--muted2)',fontSize:'.875rem'}}>No reviews yet for this event.</div>
            ) : reviews.map(r => (
              <div key={r.id} style={{background:'var(--card2)',borderRadius:10,padding:14,marginBottom:10}}>
                <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:8}}>
                  <div style={{width:34,height:34,borderRadius:'50%',background:'linear-gradient(135deg,var(--accent),var(--green))',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:800,fontSize:'.76rem',color:'#fff',flexShrink:0}}>
                    {r.userName?.slice(0,2).toUpperCase()}
                  </div>
                  <div>
                    <div style={{fontWeight:700,fontSize:'.875rem'}}>{r.userName}</div>
                    <div style={{color:'var(--yellow)',fontSize:'.85rem'}}>{'★'.repeat(r.rating)}{'☆'.repeat(5-r.rating)}</div>
                  </div>
                </div>
                <p style={{fontSize:'.84rem',color:'var(--muted2)'}}>{r.comment}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Right column — booking card */}
        <div>
          <div className="section-card" style={{position:'sticky',top:24}}>
            <div style={{textAlign:'center',paddingBottom:16,borderBottom:'1px solid var(--border)',marginBottom:16}}>
              <div style={{fontFamily:"'Syne',sans-serif",fontSize:'2.2rem',fontWeight:800}}>₹{event.normalPrice || event.price || 0}</div>
              {event.vipPrice && <div style={{fontSize:'.85rem',color:'var(--muted2)'}}>up to ₹{event.vipPrice} (VIP)</div>}
              <div style={{fontSize:'.72rem',color:'var(--muted)'}}>per seat</div>
            </div>

            {[
              ['📅','Date',      event.eventDate?.split('T')[0]],
              ['⏰','Time',      event.eventDate?.split('T')[1]?.slice(0,5)],
              ['📍','Venue',     event.venue],
              ['🗺️','Address',  event.address],
              ['🎟️','Available',`${event.availableSeats}/${event.totalCapacity} seats`],
              ['👤','Organizer', event.organizerName],
            ].filter(([,,v])=>v).map(([icon,label,val])=>(
              <div key={label} style={{display:'flex',alignItems:'flex-start',gap:10,marginBottom:12,fontSize:'.84rem'}}>
                <span>{icon}</span>
                <div>
                  <div style={{fontSize:'.67rem',textTransform:'uppercase',letterSpacing:'.05em',color:'var(--muted2)',fontWeight:700}}>{label}</div>
                  <div style={{fontWeight:500}}>{val}</div>
                </div>
              </div>
            ))}

            {/* CTA button — role-based */}
            {isAdmin || isOrganizer ? (
              /* Admin & Organizer: show reviews count, no booking */
              <div style={{background:'rgba(99,102,241,.08)',border:'1px solid rgba(99,102,241,.2)',borderRadius:10,padding:14,textAlign:'center'}}>
                <div style={{fontSize:'1.4rem',marginBottom:4}}>⭐</div>
                <div style={{fontWeight:600,fontSize:'.875rem',color:'var(--muted2)'}}>
                  {reviews.length} review{reviews.length !== 1 ? 's' : ''}
                </div>
                <div style={{fontSize:'.75rem',color:'var(--muted)',marginTop:2}}>
                  {isAdmin ? 'Admin view — booking not available' : 'Organizer view — booking not available'}
                </div>
              </div>
            ) : !user ? (
              <Link to="/login" className="auth-btn" style={{textDecoration:'none',margin:0,background:'var(--accent)'}}>Login to Book</Link>
            ) : isFull ? (
              <button className="auth-btn" disabled style={{background:'var(--muted)',cursor:'not-allowed',margin:0}}>Sold Out</button>
            ) : (
              <Link to={`/book/${event.id}`} className="auth-btn" style={{textDecoration:'none',margin:0}}>🎟️ Choose Seats</Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
