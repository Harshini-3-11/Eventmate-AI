import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { eventAPI, bookingAPI } from '../services/api';
import toast from 'react-hot-toast';
import './BookingPage.css';

export default function BookingPage() {
  const { eventId } = useParams();
  const navigate    = useNavigate();
  const [event,    setEvent]    = useState(null);
  const [seats,    setSeats]    = useState([]);
  const [selected, setSelected] = useState([]);  // local only – no reserve API
  const [booking,  setBooking]  = useState(false);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    eventAPI.getById(eventId)
      .then(r => setEvent(r.value?.data.data || r.data?.data))
      .catch(() => {});

    Promise.allSettled([
      eventAPI.getById(eventId),
      fetch(`/api/seats/event/${eventId}`,{headers:{Authorization:`Bearer ${localStorage.getItem('token')}`}}).then(r=>r.json()),
    ]).then(([ev, se]) => {
      if (ev.status === 'fulfilled') setEvent(ev.value.data.data);
      if (se.status === 'fulfilled') setSeats(se.value.data || []);
    }).catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false));
  }, [eventId]);

  const toggleSeat = (seat) => {
    if (seat.status === 'BOOKED')    return;
    const mine = selected.find(s => s.id === seat.id);
    if (!mine && seat.status === 'RESERVED') return;  // reserved by someone else
    if (mine) setSelected(prev => prev.filter(s => s.id !== seat.id));
    else      setSelected(prev => [...prev, seat]);
  };

  const handleBook = async () => {
    if (selected.length === 0) { toast.error('Please select at least one seat'); return; }
    setBooking(true);
    try {
      const res = await bookingAPI.create({
        eventId: parseInt(eventId),
        seatIds: selected.map(s => s.id),
        numberOfTickets: selected.length,
      });
      toast.success('Booking created! 🎉');
      navigate(`/payment/${res.data.data.id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
      // refresh seat map
      fetch(`/api/seats/event/${eventId}`,{headers:{Authorization:`Bearer ${localStorage.getItem('token')}`}})
        .then(r=>r.json()).then(r=>{ setSeats(r.data||[]); setSelected([]); });
      setBooking(false);
    }
  };

  if (loading) return <div className="loading"><div className="spinner"/></div>;
  if (!event)  return <div style={{padding:20,color:'var(--muted2)'}}>Event not found</div>;

  // Group seats into rows
  const rows = seats.reduce((acc, seat) => {
    const row = seat.rowLabel || seat.seatNumber?.charAt(0) || 'A';
    if (!acc[row]) acc[row] = [];
    acc[row].push(seat);
    return acc;
  }, {});

  const vipTotal    = selected.filter(s=>s.type==='VIP').reduce((s,x)=>s+parseFloat(x.price||0),0);
  const normalTotal = selected.filter(s=>s.type==='NORMAL').reduce((s,x)=>s+parseFloat(x.price||0),0);
  const grandTotal  = vipTotal + normalTotal;

  const getSeatClass = (seat) => {
    const mine = !!selected.find(s => s.id === seat.id);
    if (mine)                       return `seat sel ${seat.type?.toLowerCase()}`;
    if (seat.status === 'BOOKED')   return 'seat taken';
    if (seat.status === 'RESERVED') return 'seat taken';
    return `seat ${seat.type === 'VIP' ? 'sv' : 'sn'}`;
  };

  return (
    <div>
      <div className="booking-layout">
        {/* Seat map */}
        <div className="seat-box">
          <div className="modal-hd">
            <h2>Select Seats — {event.title}</h2>
          </div>
          <div className="modal-sub">📅 {event.eventDate?.split('T')[0]} · 📍 {event.venue}</div>

          {/* Legend */}
          <div className="legend">
            <div className="li-row"><div className="ldot" style={{background:'rgba(251,191,36,.3)',border:'1.5px solid var(--gold)'}}/>VIP Available</div>
            <div className="li-row"><div className="ldot" style={{background:'rgba(99,102,241,.2)',border:'1.5px solid var(--accent)'}}/>Normal Available</div>
            <div className="li-row"><div className="ldot" style={{background:'var(--green)'}}/>Your Selection</div>
            <div className="li-row"><div className="ldot" style={{background:'var(--card2)',opacity:.5,border:'1px solid var(--border)'}}/>Taken</div>
          </div>

          <div className="stage">🎭 &nbsp; STAGE / SCREEN &nbsp; 🎭</div>

          {/* VIP rows */}
          {Object.entries(rows).filter(([,rs]) => rs[0]?.type === 'VIP').length > 0 && (
            <>
              <div className="section-title">👑 VIP Section <span className="ptag vip-tag">₹{event.vipPrice}/seat</span></div>
              {Object.entries(rows).filter(([,rs]) => rs[0]?.type === 'VIP').map(([rowLabel, rowSeats]) => (
                <div key={rowLabel} className="seat-row">
                  <div className="row-lbl">{rowLabel}</div>
                  {rowSeats.map(seat => {
                    const mine = !!selected.find(s => s.id === seat.id);
                    const disabled = !mine && (seat.status === 'BOOKED' || seat.status === 'RESERVED');
                    return (
                      <button key={seat.id} className={getSeatClass(seat)}
                        onClick={() => toggleSeat(seat)} disabled={disabled}
                        title={`${seat.seatNumber} · VIP · ₹${seat.price}`}>
                        {seat.seatIndex ?? seat.seatNumber?.replace(/[A-Z]/,'')}
                      </button>
                    );
                  })}
                </div>
              ))}
              <div className="divider"/>
            </>
          )}

          {/* Normal rows */}
          {Object.entries(rows).filter(([,rs]) => rs[0]?.type === 'NORMAL').length > 0 && (
            <>
              <div className="section-title">💺 Normal Section <span className="ptag normal-tag">₹{event.normalPrice}/seat</span></div>
              {Object.entries(rows).filter(([,rs]) => rs[0]?.type === 'NORMAL').map(([rowLabel, rowSeats]) => (
                <div key={rowLabel} className="seat-row">
                  <div className="row-lbl">{rowLabel}</div>
                  {rowSeats.map(seat => {
                    const mine = !!selected.find(s => s.id === seat.id);
                    const disabled = !mine && (seat.status === 'BOOKED' || seat.status === 'RESERVED');
                    return (
                      <button key={seat.id} className={getSeatClass(seat)}
                        onClick={() => toggleSeat(seat)} disabled={disabled}
                        title={`${seat.seatNumber} · Normal · ₹${seat.price}`}>
                        {seat.seatIndex ?? seat.seatNumber?.replace(/[A-Z]/,'')}
                      </button>
                    );
                  })}
                </div>
              ))}
            </>
          )}

          {/* Summary */}
          <div className="seat-summary">
            <div className="ss-row">
              <span style={{color:'var(--muted2)'}}>Selected Seats</span>
              <span style={{fontWeight:600}}>
                {selected.length === 0 ? 'None' : selected.map(s => s.seatNumber).join(', ')}
              </span>
            </div>
            {selected.filter(s=>s.type==='VIP').length > 0 && (
              <div className="ss-row">
                <span style={{color:'var(--muted2)'}}>VIP × {selected.filter(s=>s.type==='VIP').length}</span>
                <span>₹{vipTotal}</span>
              </div>
            )}
            {selected.filter(s=>s.type==='NORMAL').length > 0 && (
              <div className="ss-row">
                <span style={{color:'var(--muted2)'}}>Normal × {selected.filter(s=>s.type==='NORMAL').length}</span>
                <span>₹{normalTotal}</span>
              </div>
            )}
            <div className="ss-row ss-total">
              <span>Total</span>
              <span style={{color:'var(--green)'}}>₹{grandTotal}</span>
            </div>
          </div>

          <button className="auth-btn" id="confirm-btn"
            onClick={handleBook} disabled={booking || selected.length === 0}
            style={{margin:0,background:selected.length===0?'var(--muted)':undefined}}>
            {booking ? 'Creating booking...'
              : selected.length > 0 ? `Confirm — ₹${grandTotal} (${selected.length} seat${selected.length>1?'s':''})`
              : 'Select a seat to continue'}
          </button>
          <p style={{textAlign:'center',fontSize:'.75rem',color:'var(--muted2)',marginTop:10}}>Click a selected seat again to deselect it</p>
        </div>
      </div>
    </div>
  );
}
