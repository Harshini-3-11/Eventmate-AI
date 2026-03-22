import React from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import './EventCard.css';

const categoryColors = {
  MUSIC: '#f59e0b', TECH: '#6366f1', SPORTS: '#10b981',
  ART: '#ec4899', FOOD: '#f97316', BUSINESS: '#0ea5e9',
  EDUCATION: '#8b5cf6', OTHER: '#64748b'
};

const EventCard = ({ event }) => {
  const date = event.eventDate ? format(new Date(event.eventDate), 'MMM dd, yyyy') : 'TBD';
  const time = event.eventDate ? format(new Date(event.eventDate), 'hh:mm a') : '';
  const isFull = event.availableSeats === 0;
  const catColor = categoryColors[event.category] || '#64748b';

  return (
    <div className="event-card">
      <div className="event-card-image" style={{ background: event.imageUrl ? `url(${event.imageUrl})` : `linear-gradient(135deg, ${catColor}20, ${catColor}40)`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
        {!event.imageUrl && <span className="event-card-emoji">🎪</span>}
        <span className="event-card-category" style={{ background: catColor }}>{event.category}</span>
        {isFull && <span className="event-card-full">SOLD OUT</span>}
      </div>
      <div className="event-card-body">
        <h3 className="event-card-title">{event.title}</h3>
        <div className="event-card-meta">
          <span>📅 {date} {time}</span>
          <span>📍 {event.venue}</span>
          {event.averageRating && <span>⭐ {event.averageRating.toFixed(1)}</span>}
        </div>
        <div className="event-card-footer">
          <div className="event-card-price">
            {event.price && event.price > 0 ? <strong>₹{event.price}</strong> : <strong className="free">FREE</strong>}
            <span className="seats-left">{isFull ? 'Sold out' : `${event.availableSeats} seats left`}</span>
          </div>
          <Link to={`/events/${event.id}`} className={`btn btn-sm ${isFull ? 'btn-secondary' : 'btn-primary'}`}>
            {isFull ? 'View' : 'Book Now'}
          </Link>
        </div>
      </div>
    </div>
  );
};
export default EventCard;
