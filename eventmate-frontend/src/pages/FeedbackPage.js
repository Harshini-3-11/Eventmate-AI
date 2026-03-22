import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { eventAPI, reviewAPI, bookingAPI } from '../services/api';
import toast from 'react-hot-toast';
import './FeedbackPage.css';

export default function FeedbackPage() {
  const navigate = useNavigate();
  const [bookedEvents, setBookedEvents] = useState([]); // can only review events you booked
  const [selectedEventId, setSelectedEventId] = useState('');
  const [rating, setRating] = useState(0);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [myReviews, setMyReviews] = useState([]);

  useEffect(() => {
    // Load bookings so user can only review events they attended
    Promise.allSettled([
      bookingAPI.getMy(),
      reviewAPI.getMy(),
    ]).then(([bRes, rRes]) => {
      const bookings = bRes.status === 'fulfilled' ? (bRes.value.data.data || []) : [];
      // Only show confirmed/pending bookings, deduplicate by event
      const seen = new Set();
      const unique = bookings.filter(b => {
        if (b.status === 'CANCELLED') return false;
        if (seen.has(b.eventId)) return false;
        seen.add(b.eventId);
        return true;
      });
      setBookedEvents(unique);
      if (unique.length > 0) setSelectedEventId(String(unique[0].eventId));
      if (rRes.status === 'fulfilled') setMyReviews(rRes.value.data.data || []);
    }).finally(() => setLoading(false));
  }, []);

  const alreadyReviewed = (eventId) => myReviews.some(r => String(r.eventId) === String(eventId));

  const submit = async () => {
    if (!selectedEventId) { toast.error('Please select an event'); return; }
    if (!rating)          { toast.error('Please select a rating!'); return; }
    if (!text.trim())     { toast.error('Please write your feedback!'); return; }
    if (alreadyReviewed(selectedEventId)) { toast.error('You already reviewed this event!'); return; }

    setSubmitting(true);
    try {
      await reviewAPI.create({ eventId: parseInt(selectedEventId), rating, comment: text });
      toast.success('Feedback submitted! It will appear in Reviews once approved ⭐');
      setText(''); setRating(0);
      // Refresh my reviews
      const r = await reviewAPI.getMy();
      setMyReviews(r.data.data || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit feedback');
    } finally { setSubmitting(false); }
  };

  if (loading) return <div className="loading"><div className="spinner"/></div>;

  const selectedEvent = bookedEvents.find(b => String(b.eventId) === String(selectedEventId));
  const reviewed = selectedEventId && alreadyReviewed(selectedEventId);

  return (
    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:24,alignItems:'start'}}>
      {/* Submit Form */}
      <div className="feedback-form">
        <div className="fb-title">Submit Feedback</div>

        {bookedEvents.length === 0 ? (
          <div style={{textAlign:'center',padding:'30px 0',color:'var(--muted2)'}}>
            <div style={{fontSize:'2.5rem',marginBottom:10}}>🎫</div>
            <div style={{marginBottom:8,fontWeight:600}}>No events to review yet</div>
            <div style={{fontSize:'.84rem',marginBottom:20}}>You can only review events you have booked.</div>
            <button className="btn-sm btn-sm-green" onClick={() => navigate('/events')}>Browse Events</button>
          </div>
        ) : (
          <>
            <div className="fb-field">
              <label>Select Event</label>
              <select
                className="fb-select"
                value={selectedEventId}
                onChange={e => { setSelectedEventId(e.target.value); setRating(0); setText(''); }}
              >
                {bookedEvents.map(b => (
                  <option key={b.eventId} value={b.eventId}>
                    {b.eventTitle} {alreadyReviewed(b.eventId) ? '✓ Reviewed' : ''}
                  </option>
                ))}
              </select>
            </div>

            {reviewed ? (
              <div style={{background:'rgba(34,197,94,.08)',border:'1px solid rgba(34,197,94,.2)',borderRadius:12,padding:'16px 18px',marginBottom:18,fontSize:'.875rem',color:'var(--green)'}}>
                ✅ You've already submitted a review for <strong>{selectedEvent?.eventTitle}</strong>. Thank you!
              </div>
            ) : (
              <>
                <div className="fb-field">
                  <label>Your Rating</label>
                  <div className="star-select">
                    {[1,2,3,4,5].map(n => (
                      <button key={n} className={`star-btn${n <= rating ? ' lit' : ''}`} onClick={() => setRating(n)}>⭐</button>
                    ))}
                  </div>
                </div>
                <div className="fb-field">
                  <label>Feedback</label>
                  <textarea
                    className="fb-textarea"
                    value={text}
                    onChange={e => setText(e.target.value)}
                    placeholder="Tell us about your experience..."
                  />
                </div>
                <button className="fb-submit" onClick={submit} disabled={submitting}>
                  {submitting ? 'Submitting...' : 'Submit Feedback'}
                </button>
                <p style={{color:'var(--muted2)',fontSize:'.75rem',marginTop:10,textAlign:'center'}}>
                  Your review will appear publicly after admin approval.
                </p>
              </>
            )}
          </>
        )}
      </div>

      {/* My Reviews */}
      <div className="feedback-form">
        <div className="fb-title">My Reviews</div>
        {myReviews.length === 0 ? (
          <div style={{color:'var(--muted2)',fontSize:'.85rem',padding:'20px 0',textAlign:'center'}}>
            <div style={{fontSize:'2rem',marginBottom:8}}>⭐</div>
            No reviews submitted yet.
          </div>
        ) : myReviews.map(r => (
          <div key={r.id} style={{padding:'14px 0',borderBottom:'1px solid var(--border)'}}>
            <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:4}}>
              <div style={{fontWeight:600,fontSize:'.875rem'}}>{r.eventTitle}</div>
              <span className={`event-badge ${r.status === 'APPROVED' ? 'badge-green' : r.status === 'REJECTED' ? 'badge-red' : 'badge-yellow'}`}>
                {r.status}
              </span>
            </div>
            <div style={{color:'var(--yellow)',fontSize:'.9rem',marginBottom:4}}>
              {'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}
            </div>
            <div style={{color:'var(--muted2)',fontSize:'.83rem',lineHeight:1.5}}>{r.comment}</div>
            <div style={{color:'var(--muted)',fontSize:'.72rem',marginTop:6}}>
              {r.createdAt ? new Date(r.createdAt).toLocaleDateString('en-IN', {day:'numeric',month:'short',year:'numeric'}) : ''}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
