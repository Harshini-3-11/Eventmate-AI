import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { bookingAPI } from '../services/api';
import toast from 'react-hot-toast';
import './MyBookingsPage.css';

const STATUS_BADGE = {
  CONFIRMED: 'badge-green',
  PENDING:   'badge-yellow',
  CANCELLED: 'badge-red',
};

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    bookingAPI.getMy()
      .then(r => setBookings(r.data.data || []))
      .catch(() => toast.error('Failed to load bookings'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading"><div className="spinner"/></div>;

  return (
    <div>
      <div className="page-toolbar">
        <span className="page-count">
          {bookings.length ? `${bookings.length} booking${bookings.length>1?'s':''}` : 'No bookings yet'}
        </span>
        <button className="btn-sm btn-sm-outline" onClick={()=>navigate('/events')}>Browse Events</button>
      </div>

      <div className="table-wrap">
        <div className="table-head">
          <div className="c1 th">Event</div>
          <div className="c2 th">Date & Venue</div>
          <div className="c3 th">Seat</div>
          <div className="c4 th">Amount</div>
          <div className="c5 th">Status / QR</div>
        </div>

        {bookings.length === 0 ? (
          <div className="empty-state">
            <div className="es-icon">🎫</div>
            <div>No bookings yet.{' '}
              <span style={{color:'var(--green)',cursor:'pointer'}} onClick={()=>navigate('/events')}>
                Browse events →
              </span>
            </div>
          </div>
        ) : bookings.map(b => (
          <div className="table-row" key={b.id}>
            <div className="c1">{b.eventTitle}</div>
            <div className="c2">{b.eventDate?.split('T')[0]} · {b.venue}</div>
            <div className="c3">
              <span style={{fontSize:'.73rem',fontWeight:700,padding:'3px 8px',borderRadius:6,background:'rgba(99,102,241,.1)',color:'#818cf8',border:'1px solid rgba(99,102,241,.2)'}}>
                {b.seatNumber || `${b.numberOfTickets} seat(s)`}
              </span>
            </div>
            <div className="c4">₹{b.payment?.amount || '—'}</div>
            <div className="c5">
              <span className={`event-badge ${STATUS_BADGE[b.status]||'badge-blue'}`}>{b.status}</span>
              {b.status !== 'CANCELLED' && (
                <button className="btn-sm btn-sm-outline" style={{padding:'5px 10px',fontSize:'.72rem'}} onClick={()=>navigate('/qr')}>
                  📷 QR
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
