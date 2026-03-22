import React, { useState, useEffect } from 'react';
import { reviewAPI } from '../services/api';
import './ReviewsPage.css';

const GRADIENTS = [
  'linear-gradient(135deg,#6366f1,#22c55e)',
  'linear-gradient(135deg,#f59e0b,#ef4444)',
  'linear-gradient(135deg,#22c55e,#06b6d4)',
  'linear-gradient(135deg,#a855f7,#6366f1)',
  'linear-gradient(135deg,#3b82f6,#8b5cf6)',
  'linear-gradient(135deg,#ec4899,#f59e0b)',
];

export default function ReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    reviewAPI.getAll()
      .then(r => setReviews(r.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const initials = (name) => name?.split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2) || 'U';

  if (loading) return <div className="loading"><div className="spinner"/></div>;

  return (
    <div>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:20}}>
        <span style={{color:'var(--muted2)',fontSize:'.875rem'}}>
          {reviews.length} community review{reviews.length!==1?'s':''}
        </span>
      </div>

      {reviews.length === 0 ? (
        <div style={{textAlign:'center',padding:'60px',color:'var(--muted2)'}}>
          <div style={{fontSize:'3rem',marginBottom:12}}>⭐</div>
          <div>No reviews yet. Book an event and share your experience!</div>
        </div>
      ) : (
        <div className="reviews-grid">
          {reviews.map((r, idx) => (
            <div className="review-card" key={r.id}>
              <div className="review-hd">
                <div className="rv-av" style={{background:GRADIENTS[idx%GRADIENTS.length]}}>
                  {initials(r.userName)}
                </div>
                <div>
                  <div className="rv-name">{r.userName}</div>
                  <div className="rv-event">{r.eventTitle}</div>
                </div>
              </div>
              <div className="stars">
                {'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}
              </div>
              <div className="rv-text">{r.comment}</div>
              <div className="rv-date">
                {r.createdAt ? new Date(r.createdAt).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}) : ''}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
