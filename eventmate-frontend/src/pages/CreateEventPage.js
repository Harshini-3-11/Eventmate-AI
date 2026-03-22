import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { eventAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import './AuthPages.css';
import './CreateEventPage.css';

const CATS = ['MUSIC','TECH','SPORTS','ART','FOOD','BUSINESS','EDUCATION','OTHER'];

export default function CreateEventPage() {
  const { user } = useAuth();
  const [form, setForm] = useState({
    title:'', description:'', eventDate:'', venue:'', address:'', category:'MUSIC',
    vipCapacity:10, vipPrice:999, normalCapacity:50, normalPrice:299,
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = async () => {
    if (!form.title || !form.eventDate || !form.venue) { toast.error('Please fill required fields'); return; }
    const vip    = parseInt(form.vipCapacity)    || 0;
    const normal = parseInt(form.normalCapacity) || 0;
    if (vip + normal < 1) { toast.error('Total seats must be at least 1'); return; }
    setLoading(true);
    try {
      const eventDate = form.eventDate.length === 16 ? form.eventDate + ':00' : form.eventDate;
      await eventAPI.create({
        title:          form.title,
        description:    form.description,
        eventDate,
        venue:          form.venue,
        address:        form.address,
        category:       form.category,
        totalCapacity:  vip + normal,
        vipCapacity:    vip,
        vipPrice:       parseFloat(form.vipPrice)    || 0,
        normalCapacity: normal,
        normalPrice:    parseFloat(form.normalPrice) || 0,
      });
      toast.success('Event submitted! 🎉 Waiting for admin approval.');
      navigate('/organizer/events');
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.errors || 'Failed to create event';
      toast.error(typeof msg === 'object' ? JSON.stringify(msg) : msg);
    } finally { setLoading(false); }
  };

  return (
    <div style={{ maxWidth: 620 }}>
      <div className="section-card" style={{ marginBottom: 20 }}>
        <div style={{ fontFamily:"'Syne',sans-serif", fontWeight: 700, marginBottom: 18 }}>Event Details</div>
        <div className="form-group">
          <label>Event Title *</label>
          <input placeholder="e.g. Chennai Tech Summit 2026" value={form.title} onChange={e => set('title', e.target.value)} />
        </div>
        <div className="form-group">
          <label>Description</label>
          <textarea placeholder="Describe your event..." value={form.description} onChange={e => set('description', e.target.value)}
            style={{ background:'var(--input)', border:'1.5px solid var(--border)', borderRadius:11, padding:'13px 16px', color:'var(--text)', fontSize:'.9rem', fontFamily:'inherit', outline:'none', resize:'vertical', minHeight:100, width:'100%', transition:'border-color .2s', boxSizing:'border-box' }}/>
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
          <div className="form-group">
            <label>Date & Time *</label>
            <input type="datetime-local" value={form.eventDate} onChange={e => set('eventDate', e.target.value)} />
          </div>
          <div className="form-group">
            <label>Category</label>
            <select value={form.category} onChange={e => set('category', e.target.value)}>
              {CATS.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>
        <div className="form-group">
          <label>Venue *</label>
          <input placeholder="e.g. Chennai Trade Centre" value={form.venue} onChange={e => set('venue', e.target.value)} />
        </div>
        <div className="form-group">
          <label>Address</label>
          <input placeholder="e.g. Nandambakkam, Chennai, Tamil Nadu" value={form.address} onChange={e => set('address', e.target.value)} />
        </div>
      </div>

      <div className="section-card" style={{ marginBottom: 20 }}>
        <div style={{ fontFamily:"'Syne',sans-serif", fontWeight: 700, marginBottom: 18 }}>Seat Configuration</div>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
          <div className="form-group">
            <label>👑 VIP Capacity</label>
            <input type="number" min="0" value={form.vipCapacity} onChange={e => set('vipCapacity', e.target.value)} />
          </div>
          <div className="form-group">
            <label>👑 VIP Price (₹)</label>
            <input type="number" min="0" value={form.vipPrice} onChange={e => set('vipPrice', e.target.value)} />
          </div>
          <div className="form-group">
            <label>💺 Normal Capacity</label>
            <input type="number" min="1" value={form.normalCapacity} onChange={e => set('normalCapacity', e.target.value)} />
          </div>
          <div className="form-group">
            <label>💺 Normal Price (₹)</label>
            <input type="number" min="0" value={form.normalPrice} onChange={e => set('normalPrice', e.target.value)} />
          </div>
        </div>
        <div style={{ background:'var(--card2)', border:'1px solid var(--border)', borderRadius:10, padding:14, fontSize:'.84rem', color:'var(--muted2)' }}>
          Total seats: <strong style={{ color:'var(--text)' }}>{parseInt(form.vipCapacity||0)+parseInt(form.normalCapacity||0)}</strong>
          &nbsp;·&nbsp; VIP: <strong style={{ color:'#fbbf24' }}>{form.vipCapacity}</strong>
          &nbsp;·&nbsp; Normal: <strong style={{ color:'#818cf8' }}>{form.normalCapacity}</strong>
        </div>
      </div>

      <div style={{ background:'rgba(245,158,11,.08)', border:'1px solid rgba(245,158,11,.2)', borderRadius:10, padding:12, fontSize:'.82rem', color:'#fbbf24', marginBottom:16 }}>
        ⏳ Your event will be reviewed by an admin before going live to users.
      </div>

      <button className="auth-btn" onClick={submit} disabled={loading} style={{ margin: 0 }}>
        {loading ? 'Submitting...' : '🎉 Submit Event'}
      </button>
    </div>
  );
}
